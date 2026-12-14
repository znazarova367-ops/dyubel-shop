import "server-only";
import type { DB, Lang, Order, OrderItem, OrderStatus, PaymentMethod } from "./types";
import { mutate, newId, newToken, readDB } from "./db";
import { isWholesale, unitPrice } from "./pricing";
import { escapeHtml, notifyTelegram, sendTelegram, tgSendFile } from "./notify";
import { sendSms, smsEnabled } from "./sms";
import { formatNumber, formatPrice } from "./format";
import { company, SITE_URL } from "./config";
import { gp } from "./i18n-gp";

export const PAY_LABEL: Record<PaymentMethod, { uz: string; ru: string }> = {
  cash: { uz: "Naqd", ru: "Наличные" },
  card: { uz: "Plastik karta", ru: "Пластиковая карта" },
  transfer: { uz: "Pul o‘tkazish (perechisleniye)", ru: "Перечисление" },
  click: { uz: "Click (onlayn)", ru: "Click (онлайн)" },
  payme: { uz: "Payme (onlayn)", ru: "Payme (онлайн)" },
  pickup: { uz: "Olib ketishda to‘lash (Click)", ru: "Оплата при получении (Click)" },
};

export type NewOrderInput = {
  lang: Lang;
  name: string;
  phone: string;
  carNumber: string;
  payment: PaymentMethod;
  company: string;
  inn: string;
  comment: string;
  items: { productId: string; qty: number }[];
  source: "site" | "telegram";
  telegramChatId?: number | null;
};

/** Buyurtma yaratadi (mutate ichida chaqiriladi). Narx serverda hisoblanadi. */
/** Savatchada "Mavjud" o'chirilgan mahsulot bor — buyurtma qabul qilinmaydi */
export class OutOfStockError extends Error {
  constructor(public productIds: string[], public names: string[]) {
    super("OUT_OF_STOCK");
  }
}

export function createOrder(db: DB, input: NewOrderInput): Order {
  const soldOut = db.products.filter((p) => !p.inStock && input.items.some((r) => r.productId === p.id));
  if (soldOut.length) throw new OutOfStockError(soldOut.map((p) => p.id), soldOut.map((p) => p.name[input.lang]));
  const items: OrderItem[] = [];
  for (const r of input.items.slice(0, 100)) {
    const product = db.products.find((p) => p.id === r.productId);
    if (!product || !r.qty || r.qty < 1) continue;
    const qty = Math.min(10_000_000, Math.round(r.qty));
    const price = unitPrice(product, qty);
    const existing = items.find((i) => i.productId === product.id);
    if (existing) {
      existing.qty += qty;
      existing.price = unitPrice(product, existing.qty);
      existing.wholesale = isWholesale(product, existing.qty);
      existing.lineTotal = existing.price * existing.qty;
      continue;
    }
    items.push({
      productId: product.id,
      slug: product.slug,
      sku: product.sku,
      name: product.name,
      size: product.size,
      unit: product.unit,
      price,
      qty,
      wholesale: isWholesale(product, qty),
      packQty: product.packQty ?? null,
      lineTotal: price * qty,
    });
  }
  if (items.length === 0) throw new Error("NO_ITEMS");

  db.counters.order += 1;
  const online = input.payment === "click" || input.payment === "payme";
  const o: Order = {
    id: newId("ord"),
    number: db.counters.order,
    createdAt: new Date().toISOString(),
    status: "new",
    lang: input.lang,
    payment: input.payment,
    customer: {
      name: input.name,
      phone: input.phone,
      carNumber: input.carNumber,
      company: input.company,
      inn: input.payment === "transfer" ? input.inn : "",
      comment: input.comment,
    },
    items,
    total: items.reduce((s, i) => s + i.lineTotal, 0),
    adminNote: "",
    source: input.source,
    token: newToken(),
    paymentStatus: online ? "pending" : "unpaid",
    paidAt: null,
    telegramChatId: input.telegramChatId ?? null,
    notifications: [],
  };
  db.orders.unshift(o);
  return o;
}

export function itemLines(order: Order, lang: Lang = "uz"): string {
  const pcs = lang === "uz" ? "dona" : "шт";
  return order.items
    .map(
      (i) =>
        `• ${escapeHtml(i.name[lang])} — ${i.qty} ${escapeHtml(i.unit[lang])}${i.packQty ? ` (${formatNumber(i.packQty * i.qty)} ${pcs})` : ""} × ${formatPrice(i.price, lang)}`,
    )
    .join("\n");
}

/** Menejerlar guruhiga yangi buyurtma haqida xabar */
export async function notifyNewOrder(order: Order, paidVia?: "click" | "payme"): Promise<void> {
  await notifyTelegram(
    [
      paidVia
        ? `✅ <b>Yangi buyurtma №${order.number} — ${paidVia === "click" ? "Click" : "Payme"} orqali TO‘LANGAN</b>`
        : `🛒 <b>Yangi buyurtma №${order.number}</b>${order.source === "telegram" ? " (Telegram bot)" : ""}`,
      `👤 ${escapeHtml(order.customer.name)}${order.customer.company ? `, ${escapeHtml(order.customer.company)}` : ""}`,
      `📞 ${escapeHtml(order.customer.phone)}`,
      `🚗 ${escapeHtml(order.customer.carNumber)}`,
      `💳 ${PAY_LABEL[order.payment].uz}${order.customer.inn ? ` · STIR: ${escapeHtml(order.customer.inn)}` : ""} · til: ${order.lang}` +
        (order.payment === "pickup" && order.paymentStatus !== "paid"
          ? `\n\n📍 <b>Mijoz omborda o‘z telefonidan Click orqali to‘laydi.</b>\n⛔️ Shu guruhga “✅ TO‘LANDI” xabari kelmaguncha mahsulotni BERMANG. Naqd pul olinmaydi.`
          : ""),
      "",
      itemLines(order),
      "",
      `<b>Jami: ${formatPrice(order.total, "uz")}</b>`,
      order.customer.comment ? `\n💬 ${escapeHtml(order.customer.comment)}` : "",
      order.payment === "transfer"
        ? `\n🧾 Hisob (rekvizitlar bilan), mijozga yuborish mumkin:\n${SITE_URL}/${order.lang}/pay/${order.id}?t=${order.token}`
        : order.payment === "pickup"
          ? `\n🔗 Mijozning buyurtma va Click to‘lov sahifasi (mijoz topa olmasa — shu havolani unga yuboring):\n${SITE_URL}/${order.lang}/pay/${order.id}?t=${order.token}`
          : "",
    ].join("\n"),
  );
}

/** "Olib ketishda to'layman" buyurtmasi Click orqali to'langanda — menejerlar guruhiga */
export async function notifyPickupPaid(order: Order, via: "click" | "payme"): Promise<void> {
  await notifyTelegram(
    [
      `✅ <b>TO‘LANDI — buyurtma №${order.number}</b> (${via === "click" ? "Click" : "Payme"}, olib ketishda)`,
      `👤 ${escapeHtml(order.customer.name)} · 📞 ${escapeHtml(order.customer.phone)}`,
      `🚗 ${escapeHtml(order.customer.carNumber)}`,
      `<b>${formatPrice(order.total, "uz")}</b>`,
      "",
      itemLines(order),
      "",
      "📦 Pul tushdi — mahsulotni berish mumkin.",
    ].join("\n"),
  );
}

/** Onlayn to'lov tushganda: guruh va mijozga xabarlar (Click/Payme callback'lari chaqiradi) */
export async function notifyOnlinePaid(order: Order, via: "click" | "payme"): Promise<void> {
  // "Olib ketishda" buyurtmasi guruhga oldin yuborilgan — endi faqat "to'landi" xabari
  try {
    if (order.payment === "pickup") await notifyPickupPaid(order, via);
    else await notifyNewOrder(order, via);
  } catch (e) {
    console.error(`[${via} notify group]`, e);
  }
  await notifyPaid(order);
}

/** Mijozga holat haqida matn (null — bu holat uchun xabar yuborilmaydi) */
export function statusMessage(order: Order, status: OrderStatus): string | null {
  const uz = order.lang === "uz";
  const addr = company.address[order.lang];
  const hours = company.hours[order.lang];
  switch (status) {
    case "confirmed":
      return uz
        ? `Woolstone: buyurtmangiz №${order.number} tasdiqlandi. Jami: ${formatPrice(order.total, "uz")}. Tayyor bo‘lganda xabar beramiz, shungacha yo‘lga chiqmang.`
        : `Woolstone: ваш заказ №${order.number} подтверждён. Сумма: ${formatPrice(order.total, "ru")}. Сообщим, когда он будет готов — до этого не выезжайте.`;
    case "shipping": {
      // Olib ketishda to'lov: omborda Click orqali, naqd pul olinmaydi
      const payNote =
        order.payment === "pickup" && order.paymentStatus !== "paid"
          ? uz
            ? `\n\nTo‘lov omborda, mahsulotni olayotganda — telefoningizdan Click orqali (naqd pul qabul qilinmaydi). To‘lov tugmasi: ${SITE_URL}/uz/pay/${order.id}?t=${order.token}`
            : `\n\nОплата на складе при получении — с вашего телефона через Click (наличные не принимаются). Кнопка оплаты: ${SITE_URL}/ru/pay/${order.id}?t=${order.token}`
          : "";
      return uz
        ? `Woolstone: buyurtmangiz №${order.number} tayyor! Olib ketishingiz mumkin: ${addr}. Ish vaqti: ${hours}. Tel: ${company.phone}${payNote}`
        : `Woolstone: ваш заказ №${order.number} готов! Можно забрать: ${addr}. Время работы: ${hours}. Тел: ${company.phone}${payNote}`;
    }
    case "cancelled":
      return uz
        ? `Woolstone: buyurtma №${order.number} bekor qilindi. Savollar bo‘lsa: ${company.phone}`
        : `Woolstone: заказ №${order.number} отменён. Вопросы: ${company.phone}`;
    default:
      return null;
  }
}

/** Summani SMS uchun oddiy ko'rinishda: 1 380 000 */
function smsSum(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/**
 * SMS matni — qisqa va faqat lotin/oddiy belgilar (arzonroq: 1 SMS = 160 belgi).
 * Eskiz'da shu shablonlar tasdiqlangan bo'lishi kerak (admin → Sozlamalar → SMS).
 */
export function smsMessage(order: Order, status: OrderStatus): string | null {
  const n = order.number;
  const tel = company.phone.replace(/\s/g, "");
  const uz = order.lang === "uz";
  switch (status) {
    case "confirmed":
      return uz
        ? `Woolstone: buyurtma N${n} tasdiqlandi. Summa: ${smsSum(order.total)} som. Tayyor bo'lganda xabar beramiz, shungacha kelmang.`
        : `Woolstone: заказ N${n} подтверждён. Сумма: ${smsSum(order.total)} сум.`;
    case "shipping":
      return uz
        ? `Woolstone: buyurtma N${n} tayyor. Olib ketish: Toshkent, Bobur ko'chasi 72-74B. Du-Ju 09:00-17:00. Tel: ${tel}`
        : `Woolstone: заказ N${n} готов. Бабура 72-74Б, Пн-Пт 9-17. ${tel}`;
    case "cancelled":
      return uz ? `Woolstone: buyurtma N${n} bekor qilindi. Tel: ${tel}` : `Woolstone: заказ N${n} отменён. ${tel}`;
    default:
      return null;
  }
}

/** To'lov qabul qilinganda mijozga (Telegram bog'langan bo'lsa) xabar */
export async function notifyPaid(order: Order): Promise<void> {
  if (!order.telegramChatId) return;
  // Omborda (buyurtma tayyor bo'lganda) to'langan bo'lsa — "yo'lga chiqmang" emas, "olishingiz mumkin"
  const atWarehouse = order.payment === "pickup" && (order.status === "shipping" || order.status === "done");
  const text = atWarehouse
    ? order.lang === "uz"
      ? `💳 <b>To‘lov qabul qilindi</b> — buyurtma №${order.number}, ${formatPrice(order.total, "uz")}.\n\nRahmat! Mahsulotni olishingiz mumkin.`
      : `💳 <b>Оплата получена</b> — заказ №${order.number}, ${formatPrice(order.total, "ru")}.\n\nСпасибо! Можно забирать товар.`
    : order.lang === "uz"
      ? `💳 <b>To‘lov qabul qilindi</b> — buyurtma №${order.number}, ${formatPrice(order.total, "uz")}.\n\nBuyurtmangiz tayyorlanmoqda. Tayyor bo‘lganda shu yerga “Olib ketishingiz mumkin” xabarini yuboramiz.\n⚠️ Shungacha yo‘lga chiqmang.`
      : `💳 <b>Оплата получена</b> — заказ №${order.number}, ${formatPrice(order.total, "ru")}.\n\nЗаказ готовится. Когда он будет готов, напишем сюда «Можно забирать».\n⚠️ До этого не выезжайте.`;
  await sendTelegram(order.telegramChatId, text);
}

/** Mijozga holat xabarini yuboradi: Telegram (bog'langan bo'lsa) va SMS (sozlangan bo'lsa) */
export async function notifyCustomer(order: Order, status: OrderStatus): Promise<Order["notifications"]> {
  if (status === "done") return thankAndAskReview(order);
  const text = statusMessage(order, status);
  const log: NonNullable<Order["notifications"]> = [];
  if (!text) return log;
  const at = new Date().toISOString();
  if (order.telegramChatId) {
    const ok = await sendTelegram(order.telegramChatId, escapeHtml(text));
    log.push({ at, status, channel: "telegram", ok });
  }
  if (smsEnabled() && (status === "shipping" || !order.telegramChatId)) {
    const ok = await sendSms(order.customer.phone, smsMessage(order, status) || text);
    log.push({ at, status, channel: "sms", ok });
  }
  return log;
}

/**
 * Buyurtma topshirilganda (Telegram bog'langan bo'lsa): rahmat va Google'da sharh qoldirish taklifi.
 * Har bir mijozga bir xil so'raladi — faqat mamnunlarini tanlab so'rash yoki sovg'a evaziga sharh Google qoidalariga zid.
 */
async function thankAndAskReview(order: Order): Promise<NonNullable<Order["notifications"]>> {
  if (!order.telegramChatId) return [];
  // Bir marta: holat qayta "topshirildi" qilinsa, mijozga takror yozilmaydi
  if (order.notifications?.some((n) => n.status === "done" && n.ok)) return [];
  const db = await readDB();
  const writeUrl = db.settings.reviews?.writeUrl;
  if (!writeUrl) return [];
  const uz = order.lang === "uz";
  const g = gp(order.lang);
  const text = uz
    ? `🙏 <b>Rahmat!</b> Buyurtma №${order.number} topshirildi.\n\n${g.grDone}`
    : `🙏 <b>Спасибо!</b> Заказ №${order.number} выдан.\n\n${g.grDone}`;
  const ok = await sendTelegram(order.telegramChatId, text, {
    reply_markup: { inline_keyboard: [[{ text: `⭐ ${g.grWrite}`, url: writeUrl }]] },
  });
  return [{ at: new Date().toISOString(), status: "done", channel: "telegram", ok }];
}

/** Kartaga o'tkazma chekini menejerlar guruhiga tasdiqlash tugmalari bilan yuboradi */
export async function sendReceiptToGroup(order: Order, file: { data: Buffer; name: string; type: string }): Promise<boolean> {
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!chatId) return false;
  const caption = [
    order.payment === "transfer"
      ? `🏦 <b>To‘lov topshiriqnomasi yuklandi — buyurtma №${order.number}</b>`
      : `🧾 <b>Chek yuklandi — buyurtma №${order.number}</b>`,
    `👤 ${escapeHtml(order.customer.name)} · 📞 ${escapeHtml(order.customer.phone)}`,
    order.payment === "transfer"
      ? `🏢 ${escapeHtml(order.customer.company || "")}${order.customer.inn ? ` · STIR ${escapeHtml(order.customer.inn)}` : ""} · <b>${formatPrice(order.total, "uz")}</b>`
      : `💳 Kartaga o‘tkazma · <b>${formatPrice(order.total, "uz")}</b>`,
    "",
    order.payment === "transfer"
      ? "Bank hisobingizga (rasschot) pul tushganini tekshiring, keyin tugmani bosing."
      : "Bank ilovangizda pul tushganini tekshiring, keyin tugmani bosing.",
    order.payment === "transfer" ? "" : "⏱ <b>Mijoz kutmoqda — 10 daqiqa ichida javob bering.</b>",
  ].join("\n").trim();
  const r = await tgSendFile(chatId, file, caption, {
    inline_keyboard: [[
      { text: "✅ Pul tushdi", callback_data: `rc:ok:${order.id}` },
      { text: "❌ Tushmadi", callback_data: `rc:no:${order.id}` },
    ]],
  });
  return r !== null;
}

/** Chek rad etilganda mijozga xabar */
export async function notifyReceiptRejected(order: Order): Promise<void> {
  if (!order.telegramChatId) return;
  const text =
    order.lang === "uz"
      ? `⚠️ Buyurtma №${order.number}: to‘lov hisobimizga tushmadi. Iltimos, o‘tkazmani tekshirib, chekni qayta yuklang yoki ${company.phone} ga qo‘ng‘iroq qiling.`
      : `⚠️ Заказ №${order.number}: оплата не поступила на наш счёт. Проверьте перевод и загрузите чек ещё раз или позвоните ${company.phone}.`;
  await sendTelegram(order.telegramChatId, text);
}

/** Toshkent vaqti bo'yicha ish vaqti: Du–Ju 09:00–17:00 */
export function workingNow(now = Date.now()): boolean {
  const d = new Date(now + 5 * 3600_000);
  const w = d.getUTCDay();
  const h = d.getUTCHours() + d.getUTCMinutes() / 60;
  return w >= 1 && w <= 5 && h >= 9 && h < 17;
}

/** Chek tekshirish uchun beriladigan vaqt (daqiqa) */
export const RECEIPT_SLA_MIN = 10;

let lastReminderRun = 0;
/**
 * Eslatma kerak bo'lishi mumkin bo'lgan chek bormi. Yo'q bo'lsa, eslatma bazaga umuman murojaat qilmaydi —
 * shunda Neon bazasi bo'sh paytda uxlay oladi (bepul tarifda oyiga 100 CU-soat).
 * Server qayta ishga tushganda bir marta tekshiriladi; yangi chek yuklanganda markReceiptPending() qayta yoqadi.
 */
let receiptsMaybePending = true;
export function markReceiptPending(): void {
  receiptsMaybePending = true;
}

/**
 * Tekshirilmagan cheklar bo'yicha guruhga eslatma: 5 va 10 daqiqada (faqat ish vaqtida).
 * Sahifa ochilganda va /api/health chaqirilganda ishlaydi, 30 soniyada bir martadan ko'p emas.
 */
export async function runReceiptReminders(): Promise<void> {
  const now = Date.now();
  if (now - lastReminderRun < 30_000) return;
  lastReminderRun = now;
  if (!workingNow(now) || !process.env.TELEGRAM_CHAT_ID || !receiptsMaybePending) return;
  const due: { order: Order; level: number }[] = [];
  let waiting = 0;
  await mutate((db) => {
    for (const o of db.orders) {
      const r = o.receipt;
      if (!r || r.status !== "review" || o.payment !== "card" || o.paymentStatus === "paid" || o.status === "cancelled") continue;
      const age = (now - new Date(r.at).getTime()) / 60_000;
      const sent = r.reminded || 0;
      if (sent < 2) waiting++;
      const level = age >= RECEIPT_SLA_MIN ? 2 : age >= 5 ? 1 : 0;
      if (level > sent) {
        r.reminded = level;
        due.push({ order: { ...o }, level });
        if (level >= 2) waiting--;
      }
    }
    return null;
  });
  // Barcha cheklar bo'yicha oxirgi eslatma yuborilgan — keyingi chek yuklanguncha bazani bezovta qilmaymiz
  if (waiting <= 0) receiptsMaybePending = false;
  for (const { order, level } of due) {
    const mins = Math.round((now - new Date(order.receipt!.at).getTime()) / 60_000);
    await sendTelegram(
      process.env.TELEGRAM_CHAT_ID,
      [
        level >= 2
          ? `🔴 <b>Chek ${mins} daqiqadan beri tekshirilmagan!</b> Mijoz kutib qoldi.`
          : `⏰ <b>Eslatma: chek ${mins} daqiqadan beri kutmoqda</b>`,
        `Buyurtma №${order.number} · ${escapeHtml(order.customer.name)} · ${escapeHtml(order.customer.phone)}`,
        `💳 ${formatPrice(order.total, "uz")}`,
      ].join("\n"),
      {
        reply_markup: {
          inline_keyboard: [[
            { text: "✅ Pul tushdi", callback_data: `rc:ok:${order.id}` },
            { text: "❌ Tushmadi", callback_data: `rc:no:${order.id}` },
          ]],
        },
      },
    );
  }
}
