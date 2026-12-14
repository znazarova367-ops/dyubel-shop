import "server-only";
import { createHash } from "crypto";
import { mutate, readDB } from "./db";
import { receiptLines, vatOf, vatPercent } from "./fiscal";
import { escapeHtml, notifyTelegram, sendTelegram } from "./notify";

/**
 * Click fiskalizatsiyasi (Merchant API, ofd_data/submit_items).
 * MXIK kodi bittadan ko'p bo'lgani uchun chekni Click'ga biz yuboramiz.
 * Hujjat: https://docs.click.uz/fiscalization/
 *
 * Kerakli sozlamalar: CLICK_SERVICE_ID, CLICK_SECRET_KEY, CLICK_MERCHANT_USER_ID,
 * firmaning STIR (INN) raqami (admin → Sozlamalar → Bank rekvizitlari yoki COMPANY_TIN), VAT_PERCENT.
 */
const API = "https://api.click.uz/v2/merchant";

/** Haqiqiy soliq cheki havolasi (Click'ning oraliq sahifasi emas) */
export const isSoliqUrl = (u: string) => /^https:\/\/ofd\.soliq\.uz\//.test(u);

/** Chekdagi miqdor mingdan bir ulushda yoziladi: 1000 = 1 dona (soliq cheki formati) */
const QTY_SCALE = 1000;

function auth(): string | null {
  const user = (process.env.CLICK_MERCHANT_USER_ID || "").trim();
  const secret = process.env.CLICK_SECRET_KEY || "";
  if (!user || !secret) return null;
  const ts = Math.floor(Date.now() / 1000);
  return `${user}:${createHash("sha1").update(ts + secret).digest("hex")}:${ts}`;
}

async function call(method: "GET" | "POST", path: string, body?: unknown): Promise<Record<string, unknown>> {
  const a = auth();
  if (!a) throw new Error("CLICK_MERCHANT_USER_ID yoki CLICK_SECRET_KEY yo'q");
  const res = await fetch(`${API}/${path}`, {
    method,
    headers: { Accept: "application/json", "Content-Type": "application/json", Auth: a },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  let json: Record<string, unknown> = {};
  try {
    json = JSON.parse(text);
  } catch {
    json = { error_code: -1, error_note: `HTTP ${res.status}: ${text.slice(0, 200)}` };
  }
  return json;
}

async function save(orderId: string, fiscal: { ok: boolean; note: string; qrUrl?: string; paymentId?: string }) {
  await mutate((db) => {
    const o = db.orders.find((x) => x.id === orderId);
    if (o) o.fiscal = { provider: "click", at: new Date().toISOString(), customerSent: o.fiscal?.customerSent, ...fiscal };
  });
  if (fiscal.qrUrl && isSoliqUrl(fiscal.qrUrl)) await sendReceiptToCustomer(orderId, fiscal.qrUrl);
}

/** Soliq cheki tayyor bo'lgach, mijoz buyurtmani Telegramda kuzatayotgan bo'lsa — chek havolasini bir marta yuboradi */
async function sendReceiptToCustomer(orderId: string, url: string): Promise<void> {
  const claimed = await mutate((db) => {
    const o = db.orders.find((x) => x.id === orderId);
    if (!o?.telegramChatId || !o.fiscal || o.fiscal.customerSent) return null;
    o.fiscal.customerSent = true;
    return { chatId: o.telegramChatId, number: o.number, lang: o.lang };
  });
  if (!claimed) return;
  const uz = claimed.lang !== "ru";
  const text = uz
    ? `🧾 <b>Soliq cheki</b> — buyurtma №${claimed.number}\nTo‘lovingiz uchun soliq cheki tayyor.`
    : `🧾 <b>Фискальный чек</b> — заказ №${claimed.number}\nЧек по вашей оплате готов.`;
  const ok = await sendTelegram(claimed.chatId, text, {
    reply_markup: { inline_keyboard: [[{ text: uz ? "Chekni ochish" : "Открыть чек", url }]] },
  });
  if (!ok) {
    // Yuborilmasa keyingi safar yana urinib ko'rish uchun belgini qaytaramiz
    await mutate((db) => {
      const o = db.orders.find((x) => x.id === orderId);
      if (o?.fiscal) o.fiscal.customerSent = false;
    });
  }
}

/**
 * To'lov muvaffaqiyatli bo'lgach chaqiriladi. To'lovni to'xtatmaydi: xato bo'lsa logga yozadi
 * va menejerlar guruhiga ogohlantirish yuboradi.
 * payment_id sifatida avval click_paydoc_id, rad etilsa click_trans_id yuboriladi.
 */
export async function clickFiscalize(orderId: string, paydocId: string, transId: string): Promise<void> {
  const db = await readDB();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) return;
  const fail = async (note: string) => {
    console.error(`[click fiscal] №${order.number}: ${note}`);
    await save(order.id, { ok: false, note });
    await notifyTelegram(`⚠️ <b>Soliq cheki yuborilmadi</b> — buyurtma №${order.number}\n${escapeHtml(note)}`);
  };

  const tin = (db.settings?.bank?.inn || process.env.COMPANY_TIN || "").replace(/\D/g, "");
  if (tin.length !== 9 && tin.length !== 14) return fail("Firmaning STIR (INN) raqami kiritilmagan (admin → Sozlamalar → Bank rekvizitlari)");
  const lines = receiptLines(db, order);
  if (!lines) return fail("Mahsulotlarda MXIK / qadoq kodi yoki chek qatorlari to'ldirilmagan (admin → Mahsulotlar)");

  const vat = vatPercent();
  const items = lines.map((l) => {
    const qty = l.packs * (l.perPack ?? 1);
    const item: Record<string, unknown> = {
      Name: `${l.name} шт`.slice(0, 63),
      SPIC: l.ikpu,
      PackageCode: l.packageCode,
      Price: l.totalTiyin,
      Amount: qty * QTY_SCALE,
      VAT: vatOf(l.totalTiyin, vat),
      VATPercent: vat,
      CommissionInfo: tin.length === 14 ? { PINFL: tin } : { TIN: tin },
    };
    if (l.totalTiyin % qty === 0) item.GoodPrice = l.totalTiyin / qty;
    return item;
  });
  const total = lines.reduce((s, l) => s + l.totalTiyin, 0);
  const serviceId = Number(process.env.CLICK_SERVICE_ID);

  let res: Record<string, unknown> = {};
  let usedId = "";
  for (const id of [...new Set([paydocId, transId].filter(Boolean))]) {
    usedId = id;
    const body = { service_id: serviceId, payment_id: Number(id), items, received_ecash: 0, received_cash: 0, received_card: total };
    try {
      res = await call("POST", "payment/ofd_data/submit_items", body);
    } catch (e) {
      res = { error_code: -1, error_note: e instanceof Error ? e.message : String(e) };
    }
    console.log(`[click fiscal] №${order.number} so'rov: ${JSON.stringify(body)} | javob: ${JSON.stringify(res)}`);
    if (Number(res.error_code) === 0) break;
  }
  if (Number(res.error_code) !== 0) return fail(`Click javobi: ${res.error_code} ${res.error_note ?? ""}`.trim());

  // Soliq chekining havolasi bir necha daqiqada tayyor bo'ladi. Avval Click o'z sahifasini (receipt.click.uz) beradi —
  // u ham saqlanadi, lekin haqiqiy ofd.soliq.uz havolasi chiqquncha so'rab turamiz
  await save(order.id, { ok: true, note: "Yuborildi", paymentId: usedId });
  for (const wait of [10_000, 30_000, 90_000, 180_000, 300_000, 600_000]) {
    await new Promise((r) => setTimeout(r, wait));
    const url = await fetchReceiptUrl(serviceId, usedId);
    if (!url) continue;
    await save(order.id, { ok: true, note: "Yuborildi", paymentId: usedId, qrUrl: url });
    console.log(`[click fiscal] №${order.number} chek: ${url}`);
    if (isSoliqUrl(url)) return;
  }
}

async function fetchReceiptUrl(serviceId: number, paymentId: string): Promise<string> {
  try {
    const d = await call("GET", `payment/ofd_data/${serviceId}/${paymentId}`);
    return typeof d.qrCodeURL === "string" ? d.qrCodeURL : "";
  } catch {
    return "";
  }
}

/**
 * Admin "chekni ochish" tugmasi uchun: saqlangan havola soliq havolasi bo'lmasa, Click'dan qayta so'raydi.
 * Natija: ochiladigan havola (topilmasa — saqlangani yoki bo'sh satr).
 */
export async function clickReceiptUrl(orderId: string): Promise<string> {
  const db = await readDB();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order?.fiscal?.ok) return "";
  const saved = order.fiscal.qrUrl || "";
  if (isSoliqUrl(saved)) return saved;
  const paymentId =
    order.fiscal.paymentId ||
    db.payments.find((t) => t.provider === "click" && t.orderId === order.id && t.state === 2)?.extDoc ||
    "";
  if (!paymentId) return saved;
  const url = await fetchReceiptUrl(Number(process.env.CLICK_SERVICE_ID), paymentId);
  if (url && url !== saved) {
    await mutate((d) => {
      const o = d.orders.find((x) => x.id === order.id);
      if (o?.fiscal) o.fiscal = { ...o.fiscal, qrUrl: url, paymentId };
    });
    if (isSoliqUrl(url)) await sendReceiptToCustomer(order.id, url);
  }
  return url || saved;
}
