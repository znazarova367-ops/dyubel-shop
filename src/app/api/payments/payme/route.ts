import { NextResponse } from "next/server";
import { receiptLines, vatPercent } from "@/lib/fiscal";
import { timingSafeEqual } from "crypto";
import { mutate, newId, readDB } from "@/lib/db";
import type { DB, Order, PaymentTx } from "@/lib/types";
import { notifyOnlinePaid } from "@/lib/orders";

export const runtime = "nodejs";

/**
 * Payme Merchant API (JSON-RPC). Payme serveri shu manzilga murojaat qiladi.
 * Hujjat: https://developer.help.paycom.uz
 */
const TIMEOUT = 12 * 60 * 60 * 1000; // 12 soat

type RpcError = { code: number; message: { uz: string; ru: string; en: string }; data?: string };

class PaymeError extends Error {
  constructor(public rpc: RpcError) {
    super(rpc.message.en);
  }
}

const E = {
  auth: (): RpcError => ({ code: -32504, message: { uz: "Ruxsat yo‘q", ru: "Недостаточно привилегий", en: "Insufficient privileges" } }),
  parse: (): RpcError => ({ code: -32700, message: { uz: "JSON xato", ru: "Ошибка разбора JSON", en: "Parse error" } }),
  method: (): RpcError => ({ code: -32601, message: { uz: "Metod topilmadi", ru: "Метод не найден", en: "Method not found" } }),
  amount: (): RpcError => ({ code: -31001, message: { uz: "Summa noto‘g‘ri", ru: "Неверная сумма", en: "Incorrect amount" } }),
  order: (): RpcError => ({ code: -31050, message: { uz: "Buyurtma topilmadi", ru: "Заказ не найден", en: "Order not found" }, data: "order_id" }),
  orderBusy: (): RpcError => ({ code: -31051, message: { uz: "Buyurtma uchun boshqa to‘lov kutilmoqda", ru: "Заказ ожидает другой оплаты", en: "Order is busy" }, data: "order_id" }),
  orderClosed: (): RpcError => ({ code: -31052, message: { uz: "Buyurtma to‘langan yoki bekor qilingan", ru: "Заказ уже оплачен или отменён", en: "Order is not available" }, data: "order_id" }),
  txNotFound: (): RpcError => ({ code: -31003, message: { uz: "Tranzaksiya topilmadi", ru: "Транзакция не найдена", en: "Transaction not found" } }),
  cannotPerform: (): RpcError => ({ code: -31008, message: { uz: "Amalni bajarib bo‘lmaydi", ru: "Невозможно выполнить операцию", en: "Unable to perform operation" } }),
  cannotCancel: (): RpcError => ({ code: -31007, message: { uz: "Buyurtma topshirilgan, bekor qilib bo‘lmaydi", ru: "Заказ выдан, отмена невозможна", en: "Unable to cancel" } }),
};

function authorized(req: Request): boolean {
  const key = process.env.PAYME_KEY;
  if (!key) return false;
  const header = req.headers.get("authorization") || "";
  const expected = `Basic ${Buffer.from(`Paycom:${key}`).toString("base64")}`;
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function findOrder(db: DB, account: unknown): Order {
  const acc = (account ?? {}) as Record<string, unknown>;
  const num = Number(acc.order_id);
  const order = db.orders.find((o) => o.number === num);
  if (!order) throw new PaymeError(E.order());
  return order;
}

function checkOrder(order: Order, amount: number) {
  if (order.status === "cancelled" || order.paymentStatus === "paid") throw new PaymeError(E.orderClosed());
  if (amount !== order.total * 100) throw new PaymeError(E.amount());
}

/**
 * Soliq cheki uchun mahsulotlar ro'yxati (Payme "detail").
 * Faqat hamma mahsulotda MXIK va qadoq kodi kiritilgan bo'lsa yuboriladi.
 * Pachkada alohida tovarlar bo'lsa (dyubel + mix) — har biri alohida qator.
 * QQS foizi: VAT_PERCENT (masalan 12; QQS to'lamasangiz 0).
 */
function fiscalDetail(db: DB, order: Order) {
  const lines = receiptLines(db, order);
  if (!lines) return null;
  const vat = vatPercent();
  const items = lines.map((l) => ({
    title: (l.perPack ? `${l.name} (${l.perPack} шт)` : l.name).slice(0, 120),
    price: l.packTiyin,
    count: l.packs,
    code: l.ikpu,
    package_code: l.packageCode,
    vat_percent: vat,
  }));
  return { receipt_type: 0, items };
}

function txView(t: PaymentTx) {
  return {
    create_time: t.createTime,
    perform_time: t.performTime,
    cancel_time: t.cancelTime,
    transaction: t.id,
    state: t.state,
    reason: t.reason,
  };
}

export async function POST(req: Request) {
  let body: { id?: number; method?: string; params?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ jsonrpc: "2.0", id: null, error: E.parse() });
  }
  const id = body.id ?? null;
  const reply = (result: unknown) => NextResponse.json({ jsonrpc: "2.0", id, result });
  const fail = (error: RpcError) => NextResponse.json({ jsonrpc: "2.0", id, error });

  if (!authorized(req)) return fail(E.auth());
  const p = body.params ?? {};

  try {
    switch (body.method) {
      case "CheckPerformTransaction": {
        const db = await readDB();
        const order = findOrder(db, p.account);
        checkOrder(order, Number(p.amount));
        const detail = fiscalDetail(db, order);
        return reply(detail ? { allow: true, detail } : { allow: true });
      }

      case "CreateTransaction": {
        const result = await mutate((db) => {
          const extId = String(p.id);
          const existing = db.payments.find((t) => t.provider === "payme" && t.extId === extId);
          if (existing) {
            if (existing.state !== 1) throw new PaymeError(E.cannotPerform());
            if (Date.now() - existing.createTime > TIMEOUT) {
              existing.state = -1;
              existing.cancelTime = Date.now();
              existing.reason = 4;
              return { expired: true as const };
            }
            return { create_time: existing.createTime, transaction: existing.id, state: existing.state };
          }
          const order = findOrder(db, p.account);
          checkOrder(order, Number(p.amount));
          const busy = db.payments.find((t) => t.orderId === order.id && t.state === 1);
          if (busy) throw new PaymeError(E.orderBusy());
          const tx: PaymentTx = {
            id: newId("pm"),
            provider: "payme",
            extId,
            extTime: Number(p.time) || Date.now(),
            orderId: order.id,
            amount: Number(p.amount),
            state: 1,
            createTime: Date.now(),
            performTime: 0,
            cancelTime: 0,
            reason: null,
          };
          db.payments.push(tx);
          return { create_time: tx.createTime, transaction: tx.id, state: tx.state };
        });
        // Vaqti o'tgan tranzaksiya bekor qilinib saqlandi — endi xato qaytaramiz
        if ("expired" in result) return fail(E.cannotPerform());
        return reply(result);
      }

      case "PerformTransaction": {
        let paidOrder: Order | null = null;
        const result = await mutate((db) => {
          const tx = db.payments.find((t) => t.provider === "payme" && t.extId === String(p.id));
          if (!tx) throw new PaymeError(E.txNotFound());
          if (tx.state === 2) return { transaction: tx.id, perform_time: tx.performTime, state: 2 };
          if (tx.state !== 1) throw new PaymeError(E.cannotPerform());
          if (Date.now() - tx.createTime > TIMEOUT) {
            tx.state = -1;
            tx.cancelTime = Date.now();
            tx.reason = 4;
            return { expired: true as const };
          }
          tx.state = 2;
          tx.performTime = Date.now();
          const order = db.orders.find((o) => o.id === tx.orderId);
          if (order) {
            order.paymentStatus = "paid";
            order.paidAt = new Date().toISOString();
            paidOrder = { ...order };
          }
          return { transaction: tx.id, perform_time: tx.performTime, state: 2 };
        });
        if ("expired" in result) return fail(E.cannotPerform());
        if (paidOrder) {
          const o = paidOrder as Order;
          await notifyOnlinePaid(o, "payme");
        }
        return reply(result);
      }

      case "CancelTransaction": {
        const result = await mutate((db) => {
          const tx = db.payments.find((t) => t.provider === "payme" && t.extId === String(p.id));
          if (!tx) throw new PaymeError(E.txNotFound());
          const order = db.orders.find((o) => o.id === tx.orderId);
          if (tx.state === 1) {
            tx.state = -1;
            tx.cancelTime = Date.now();
            tx.reason = Number(p.reason) || null;
            if (order && order.paymentStatus !== "paid") order.paymentStatus = "pending";
          } else if (tx.state === 2) {
            if (order && order.status === "done") throw new PaymeError(E.cannotCancel());
            tx.state = -2;
            tx.cancelTime = Date.now();
            tx.reason = Number(p.reason) || null;
            if (order) {
              order.paymentStatus = "cancelled";
              order.paidAt = null;
            }
          }
          return { transaction: tx.id, cancel_time: tx.cancelTime, state: tx.state };
        });
        return reply(result);
      }

      case "CheckTransaction": {
        const db = await readDB();
        const tx = db.payments.find((t) => t.provider === "payme" && t.extId === String(p.id));
        if (!tx) throw new PaymeError(E.txNotFound());
        return reply(txView(tx));
      }

      case "GetStatement": {
        const db = await readDB();
        const from = Number(p.from) || 0;
        const to = Number(p.to) || Date.now();
        const transactions = db.payments
          .filter((t) => t.provider === "payme" && t.createTime >= from && t.createTime <= to)
          .map((t) => {
            const order = db.orders.find((o) => o.id === t.orderId);
            return {
              id: t.extId,
              time: t.extTime,
              amount: t.amount,
              account: { order_id: order ? String(order.number) : "" },
              ...txView(t),
            };
          });
        return reply({ transactions });
      }

      default:
        return fail(E.method());
    }
  } catch (err) {
    if (err instanceof PaymeError) return fail(err.rpc);
    console.error("Payme error:", err);
    return fail({ code: -32400, message: { uz: "Tizim xatosi", ru: "Системная ошибка", en: "System error" } });
  }
}
