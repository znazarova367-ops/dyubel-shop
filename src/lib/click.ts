import "server-only";
import { createHash, timingSafeEqual } from "crypto";
import { mutate } from "./db";
import type { Order, PaymentTx } from "./types";
import { notifyOnlinePaid } from "./orders";
import { clickFiscalize } from "./clickFiscal";

/**
 * Click SHOP API: Prepare (action=0) va Complete (action=1).
 * Hujjat: https://docs.click.uz/click-api-request
 */
export const CLICK_ERR = {
  ok: [0, "Success"],
  sign: [-1, "SIGN CHECK FAILED!"],
  amount: [-2, "Incorrect parameter amount"],
  action: [-3, "Action not found"],
  paid: [-4, "Already paid"],
  order: [-5, "User does not exist"],
  tx: [-6, "Transaction does not exist"],
  request: [-8, "Error in request from click"],
  cancelled: [-9, "Transaction cancelled"],
} as const;

type Params = Record<string, string>;

async function readParams(req: Request): Promise<Params> {
  const type = req.headers.get("content-type") || "";
  if (type.includes("application/json")) {
    const j = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    return Object.fromEntries(Object.entries(j).map(([k, v]) => [k, String(v ?? "")]));
  }
  const text = await req.text();
  return Object.fromEntries(new URLSearchParams(text).entries());
}

function signOk(p: Params, withPrepareId: boolean): boolean {
  const secret = process.env.CLICK_SECRET_KEY || "";
  const src =
    p.click_trans_id +
    p.service_id +
    secret +
    p.merchant_trans_id +
    (withPrepareId ? p.merchant_prepare_id : "") +
    p.amount +
    p.action +
    p.sign_time;
  const md5 = createHash("md5").update(src).digest("hex");
  const a = Buffer.from(md5);
  const b = Buffer.from(String(p.sign_string || ""));
  return a.length === b.length && timingSafeEqual(a, b);
}

type Res = Record<string, string | number>;

/** Click so'rovi va bizning javobni Render Logs'ga yozadi (muammoni tez topish uchun). Maxfiy kalit so'rovda yo'q */
function logClick(kind: "prepare" | "complete", p: Params, res: Res) {
  console.log(`[click ${kind}] so'rov: ${JSON.stringify(p)} | javob: ${JSON.stringify(res)}`);
}

export async function clickPrepare(req: Request): Promise<Res> {
  const p = await readParams(req);
  const res = await prepareInner(p);
  logClick("prepare", p, res);
  return res;
}

async function prepareInner(p: Params): Promise<Res> {
  const base = { click_trans_id: p.click_trans_id, merchant_trans_id: p.merchant_trans_id };
  const err = (e: readonly [number, string]) => ({ ...base, merchant_prepare_id: 0, error: e[0], error_note: e[1] });

  if (!p.click_trans_id || !p.sign_string) return err(CLICK_ERR.request);
  if (p.service_id !== process.env.CLICK_SERVICE_ID || !signOk(p, false)) return err(CLICK_ERR.sign);
  if (p.action !== "0") return err(CLICK_ERR.action);

  return mutate((db) => {
    const order = db.orders.find((o) => String(o.number) === p.merchant_trans_id);
    if (!order) return err(CLICK_ERR.order);
    if (order.paymentStatus === "paid") return err(CLICK_ERR.paid);
    if (order.status === "cancelled") return err(CLICK_ERR.cancelled);
    if (Math.abs(Number(p.amount) - order.total) > 0.01) return err(CLICK_ERR.amount);

    let tx = db.payments.find((t) => t.provider === "click" && t.extId === p.click_trans_id);
    if (!tx) {
      // Click merchant_prepare_id ni int deb qabul qiladi: kichik tartib raqami (1, 2, 3 ...), 32-bit chegaradan oshmaydi
      let prepareId = (db.counters.clickPrepare ?? 0) + 1;
      while (db.payments.some((t) => t.provider === "click" && t.id === String(prepareId))) prepareId++;
      db.counters.clickPrepare = prepareId;
      tx = {
        id: String(prepareId),
        provider: "click",
        extId: p.click_trans_id,
        extDoc: p.click_paydoc_id || undefined,
        extTime: Date.now(),
        orderId: order.id,
        amount: Math.round(Number(p.amount) * 100),
        state: 1,
        createTime: Date.now(),
        performTime: 0,
        cancelTime: 0,
        reason: null,
      } satisfies PaymentTx;
      db.payments.push(tx);
    }
    return { ...base, merchant_prepare_id: Number(tx.id), error: 0, error_note: "Success" };
  });
}

export async function clickComplete(req: Request): Promise<Res> {
  const p = await readParams(req);
  const res = await completeInner(p);
  logClick("complete", p, res);
  return res;
}

async function completeInner(p: Params): Promise<Res> {
  const base = { click_trans_id: p.click_trans_id, merchant_trans_id: p.merchant_trans_id };
  const err = (e: readonly [number, string]) => ({ ...base, merchant_confirm_id: 0, error: e[0], error_note: e[1] });

  if (!p.click_trans_id || !p.sign_string) return err(CLICK_ERR.request);
  if (p.service_id !== process.env.CLICK_SERVICE_ID || !signOk(p, true)) return err(CLICK_ERR.sign);
  if (p.action !== "1") return err(CLICK_ERR.action);

  let paid: Order | null = null;
  const result = await mutate((db) => {
    const order = db.orders.find((o) => String(o.number) === p.merchant_trans_id);
    if (!order) return err(CLICK_ERR.order);
    const tx = db.payments.find((t) => t.provider === "click" && t.id === p.merchant_prepare_id);
    // Tranzaksiya Prepare'dagi bilan aynan bir xil bo'lishi kerak: buyurtma ham, click_trans_id ham
    if (!tx || tx.orderId !== order.id || tx.extId !== p.click_trans_id) return err(CLICK_ERR.tx);
    if (Math.abs(Number(p.amount) - order.total) > 0.01) return err(CLICK_ERR.amount);
    // Idempotentlik: Click shu tranzaksiya uchun Complete'ni qayta yuborsa (javobimiz yetib bormagan bo'lishi mumkin),
    // xuddi o'sha muvaffaqiyatli javobni qaytaramiz — buyurtma va xabarlarga qayta tegmaymiz
    if (tx.state === 2) {
      if (Number(p.error) < 0) return err(CLICK_ERR.paid);
      return { ...base, merchant_confirm_id: Number(tx.id), error: 0, error_note: "Success" };
    }
    if (order.paymentStatus === "paid") return err(CLICK_ERR.paid);
    if (tx.state < 0) return err(CLICK_ERR.cancelled);

    // Click to'lov amalga oshmaganini bildirsa — bekor qilamiz
    if (Number(p.error) < 0) {
      tx.state = -1;
      tx.cancelTime = Date.now();
      return err(CLICK_ERR.cancelled);
    }
    tx.state = 2;
    tx.performTime = Date.now();
    if (p.click_paydoc_id) tx.extDoc = p.click_paydoc_id;
    order.paymentStatus = "paid";
    order.paidAt = new Date().toISOString();
    paid = { ...order };
    return { ...base, merchant_confirm_id: Number(tx.id), error: 0, error_note: "Success" };
  });
  if (paid) {
    const o = paid as Order;
    // Click'ga darhol javob qaytaramiz: guruh/mijoz xabarlari va soliq cheki fonda ketadi
    // (Telegram yoki SMS sekinlashsa ham Click javobni kutib qolmaydi)
    void (async () => {
      await notifyOnlinePaid(o, "click").catch((e) => console.error("[click notify]", e));
    })();
    void clickFiscalize(o.id, p.click_paydoc_id || "", p.click_trans_id || "").catch((e) => console.error("[click fiscal]", e));
  }
  return result;
}
