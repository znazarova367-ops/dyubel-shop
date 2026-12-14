import "server-only";
import { cardReady, type BotSession, type DB, type Lang, type Order, type OrderStatus, type PaymentMethod } from "./types";
import { mutate } from "./db";
import { tgCall, escapeHtml, chatIdFix } from "./notify";
import { createOrder, notifyNewOrder, notifyPaid, notifyReceiptRejected, OutOfStockError, PAY_LABEL } from "./orders";
import { clickCheckoutUrl, onlineMethods, payPageUrl, paymeCheckoutUrl } from "./payments";
import { formatNumber, formatPrice } from "./format";
import { normalizePhone } from "./validate";
import { unitPrice } from "./pricing";
import { company, SITE_URL } from "./config";

/* ---------- Telegram turlari (faqat kerakli maydonlar) ---------- */
type TgUser = { id: number; first_name?: string; last_name?: string; language_code?: string };
type TgChat = { id: number; type: string };
type TgMessage = {
  message_id: number;
  chat: TgChat;
  from?: TgUser;
  text?: string;
  caption?: string;
  contact?: { phone_number: string; user_id?: number; first_name?: string };
};
type TgCallback = { id: string; from: TgUser; data?: string; message?: TgMessage };
export type TgUpdate = { update_id: number; message?: TgMessage; callback_query?: TgCallback };

type Out = { method: string; payload: Record<string, unknown> };
type Kb = Record<string, unknown>;

/* ---------- Matnlar ---------- */
const T = {
  uz: {
    btnOrder: "🛒 Buyurtma berish",
    btnPrices: "💰 Narxlar",
    btnMy: "📦 Buyurtmalarim",
    btnAddr: "📍 Manzil",
    btnContact: "📞 Aloqa",
    btnLang: "🇷🇺 Русский",
    btnCancel: "❌ Bekor qilish",
    btnPhone: "📱 Raqamni yuborish",
    welcome: (n: string) =>
      `Assalomu alaykum${n ? `, ${n}` : ""}! 👋\n\n<b>Woolstone</b> — issiqlik izolyatsiyasi uchun dyubel-zontlar. Metall mix bilan komplekt, 1 pachkada 500 dona.\n\nBuyurtma berish uchun «🛒 Buyurtma berish» tugmasini bosing.`,
    chooseSize: "O‘lchamni tanlang (narx 1 pachka = 500 dona uchun):",
    howMany: (s: string) => `<b>${s}</b> — nechta pachka kerak?\nTugmani bosing yoki raqam yozing.`,
    badQty: "Pachka sonini raqam bilan yozing, masalan: 4",
    cart: "🧾 <b>Savatcha</b>",
    total: "Jami",
    more: "➕ Yana o‘lcham",
    checkout: "✅ Rasmiylashtirish",
    clear: "🗑 Tozalash",
    cleared: "Savatcha tozalandi.",
    emptyCart: "Savatcha bo‘sh. Avval o‘lcham tanlang.",
    askPhone: "Telefon raqamingizni yuboring: pastdagi tugmani bosing yoki raqamni yozing.",
    badPhone: "Telefon raqam noto‘g‘ri. Masalan: +998 90 123 45 67",
    askCar: "🚗 Mashina raqamingizni yozing (masalan, 01 A 123 BC).\nBuyurtmani omborda shu mashinaga topshiramiz.",
    askPay: "💳 To‘lov usulini tanlang:",
    askCompany: "Kompaniya nomini yozing:",
    askInn: "Kompaniya STIR (INN) raqamini yozing (9 ta raqam):",
    badInn: "STIR 9 ta raqamdan iborat bo‘lishi kerak.",
    confirmTitle: "📋 <b>Buyurtmani tekshiring</b>",
    phone: "Telefon",
    car: "Mashina",
    pay: "To‘lov",
    companyL: "Kompaniya",
    pickup: "Olib ketish",
    ok: "✅ Tasdiqlash",
    cancel: "❌ Bekor qilish",
    cancelled: "Bekor qilindi.",
    done: (n: number) =>
      `✅ <b>Buyurtma №${n} qabul qilindi!</b>\n\nMenejerimiz tez orada bog‘lanadi. Buyurtma tayyor bo‘lganda shu yerga “Olib ketishingiz mumkin” xabarini yuboramiz.\n\n⚠️ Shu xabar kelmaguncha yo‘lga chiqmang.`,
    payNow: "💳 Onlayn to‘lash",
    linked: (n: number) => `🔔 Buyurtma №${n} kuzatuvga olindi. Holati o‘zgarganda shu yerga xabar yuboramiz.`,
    linkFail: "Buyurtma topilmadi. Havolani saytdan qayta oching.",
    noOrders: "Sizda hali buyurtma yo‘q.",
    myTitle: "📦 <b>Oxirgi buyurtmalaringiz</b>",
    pricesTitle: "💰 <b>Narxlar</b> (1 pachka = 500 dona, mix bilan)",
    perPiece: "1 dona",
    perPack: "1 pachka",
    unknown: "Quyidagi tugmalardan birini tanlang 👇",
    hours: "Ish vaqti",
    site: "Sayt",
    map: "Xaritada ochish",
    status: { new: "Yangi", confirmed: "Tasdiqlangan", shipping: "Tayyor — olib ketishingiz mumkin", done: "Bajarildi", cancelled: "Bekor qilingan" } as Record<OrderStatus, string>,
    paid: "to‘langan",
  },
  ru: {
    btnOrder: "🛒 Сделать заказ",
    btnPrices: "💰 Цены",
    btnMy: "📦 Мои заказы",
    btnAddr: "📍 Адрес",
    btnContact: "📞 Контакты",
    btnLang: "🇺🇿 O‘zbekcha",
    btnCancel: "❌ Отмена",
    btnPhone: "📱 Отправить номер",
    welcome: (n: string) =>
      `Здравствуйте${n ? `, ${n}` : ""}! 👋\n\n<b>Woolstone</b> — дюбели-зонтики для теплоизоляции. В комплекте с металлическим гвоздём, 500 шт в пачке.\n\nЧтобы оформить заказ, нажмите «🛒 Сделать заказ».`,
    chooseSize: "Выберите размер (цена за 1 пачку = 500 шт):",
    howMany: (s: string) => `<b>${s}</b> — сколько пачек нужно?\nНажмите кнопку или напишите число.`,
    badQty: "Напишите количество пачек числом, например: 4",
    cart: "🧾 <b>Корзина</b>",
    total: "Итого",
    more: "➕ Ещё размер",
    checkout: "✅ Оформить",
    clear: "🗑 Очистить",
    cleared: "Корзина очищена.",
    emptyCart: "Корзина пуста. Сначала выберите размер.",
    askPhone: "Отправьте номер телефона: нажмите кнопку ниже или напишите номер.",
    badPhone: "Неверный номер. Например: +998 90 123 45 67",
    askCar: "🚗 Напишите номер машины (например, 01 A 123 BC).\nНа складе выдадим заказ на эту машину.",
    askPay: "💳 Выберите способ оплаты:",
    askCompany: "Напишите название компании:",
    askInn: "Напишите ИНН компании (9 цифр):",
    badInn: "ИНН должен состоять из 9 цифр.",
    confirmTitle: "📋 <b>Проверьте заказ</b>",
    phone: "Телефон",
    car: "Машина",
    pay: "Оплата",
    companyL: "Компания",
    pickup: "Самовывоз",
    ok: "✅ Подтвердить",
    cancel: "❌ Отменить",
    cancelled: "Отменено.",
    done: (n: number) =>
      `✅ <b>Заказ №${n} принят!</b>\n\nМенеджер скоро свяжется с вами. Когда заказ будет готов, мы напишем сюда «Можно забирать».\n\n⚠️ Пока не выезжайте — дождитесь этого сообщения.`,
    payNow: "💳 Оплатить онлайн",
    linked: (n: number) => `🔔 Заказ №${n} на отслеживании. Сообщим сюда, когда статус изменится.`,
    linkFail: "Заказ не найден. Откройте ссылку с сайта ещё раз.",
    noOrders: "У вас пока нет заказов.",
    myTitle: "📦 <b>Ваши последние заказы</b>",
    pricesTitle: "💰 <b>Цены</b> (1 пачка = 500 шт, с гвоздём)",
    perPiece: "1 шт",
    perPack: "1 пачка",
    unknown: "Выберите одну из кнопок ниже 👇",
    hours: "Время работы",
    site: "Сайт",
    map: "Открыть на карте",
    status: { new: "Новый", confirmed: "Подтверждён", shipping: "Готов — можно забирать", done: "Выполнен", cancelled: "Отменён" } as Record<OrderStatus, string>,
    paid: "оплачен",
  },
};

type Tx = (typeof T)["uz"];

function mainKb(t: Tx): Kb {
  return {
    keyboard: [
      [{ text: t.btnOrder }, { text: t.btnPrices }],
      [{ text: t.btnMy }, { text: t.btnAddr }],
      [{ text: t.btnContact }, { text: t.btnLang }],
    ],
    resize_keyboard: true,
  };
}

const cancelKb = (t: Tx): Kb => ({ keyboard: [[{ text: t.btnCancel }]], resize_keyboard: true });

function is(text: string, key: keyof Tx): boolean {
  return text === T.uz[key] || text === T.ru[key];
}

/* ---------- Asosiy ishlov ---------- */
export async function handleUpdate(u: TgUpdate): Promise<void> {
  // Menejerlar guruhida chekni tasdiqlash tugmalari
  if (u.callback_query?.data?.startsWith("rc:")) return handleReceiptDecision(u.callback_query);
  const outs: Out[] = [];
  let created: Order | null = null;

  await mutate((db) => {
    created = processUpdate(db, u, outs);
  });

  for (const o of outs) await tgCall(o.method, o.payload);
  // Onlayn to'lovda guruhga buyurtma faqat pul tushgach yuboriladi (click.ts / payme)
  const c = created as Order | null;
  if (c && c.payment !== "click" && c.payment !== "payme") await notifyNewOrder(c);
}

function processUpdate(db: DB, u: TgUpdate, outs: Out[]): Order | null {
  const msg = u.message ?? u.callback_query?.message;
  const from = u.message?.from ?? u.callback_query?.from;
  if (!msg || !from || msg.chat.type !== "private") return null;
  const chatId = msg.chat.id;
  const key = String(chatId);

  const s: BotSession = (db.botSessions[key] ??= {
    step: "idle",
    lang: from.language_code?.startsWith("ru") ? "ru" : "uz",
    cart: [],
    updatedAt: new Date().toISOString(),
  });
  s.updatedAt = new Date().toISOString();
  s.name = [from.first_name, from.last_name].filter(Boolean).join(" ").slice(0, 100) || s.name;

  const send = (text: string, reply_markup?: Kb) =>
    outs.push({ method: "sendMessage", payload: { chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true, reply_markup } });
  const t = () => T[s.lang];

  /* ----- Callback tugmalar ----- */
  if (u.callback_query) {
    outs.push({ method: "answerCallbackQuery", payload: { callback_query_id: u.callback_query.id } });
    const data = u.callback_query.data || "";
    const [cmd, arg] = data.split(":");
    switch (cmd) {
      case "sz": {
        const p = db.products.find((x) => x.id === arg);
        if (!p || !p.inStock) return askSize(db, s, send, t());
        s.pendingProductId = p.id;
        s.step = "qty";
        send(t().howMany(p.name[s.lang]), {
          inline_keyboard: [[1, 2, 3, 5].map(qtyBtn), [10, 20, 50, 100].map(qtyBtn)],
        });
        return null;
      }
      case "q":
        return addQty(db, s, Number(arg), send, t());
      case "more":
        return askSize(db, s, send, t());
      case "clear":
        s.cart = [];
        s.step = "idle";
        send(t().cleared, mainKb(t()));
        return null;
      case "checkout":
        if (!s.cart.length) return askSize(db, s, send, t());
        s.step = "phone";
        send(t().askPhone, { keyboard: [[{ text: t().btnPhone, request_contact: true }], [{ text: t().btnCancel }]], resize_keyboard: true, one_time_keyboard: true });
        return null;
      case "pay": {
        const methods = availableMethods();
        if (!methods.includes(arg as PaymentMethod) || s.step !== "payment") return null;
        s.payment = arg as PaymentMethod;
        if (s.payment === "transfer") {
          s.step = "company";
          send(t().askCompany, cancelKb(t()));
          return null;
        }
        return askConfirm(db, s, send, t());
      }
      case "ok":
        if (s.step !== "confirm") return null;
        return finish(db, s, chatId, send, t());
      case "no":
        reset(s);
        send(t().cancelled, mainKb(t()));
        return null;
    }
    return null;
  }

  /* ----- Matnli xabarlar ----- */
  const m = u.message!;
  const text = (m.text || "").trim();

  if (text.startsWith("/start")) {
    const payload = text.split(/\s+/)[1] || "";
    const link = /^o(\d+)_([A-Za-z0-9_-]+)$/.exec(payload);
    if (link) {
      const order = db.orders.find((o) => o.number === Number(link[1]) && o.token === link[2]);
      if (order) {
        order.telegramChatId = chatId;
        s.lang = order.lang;
        send(t().linked(order.number), mainKb(t()));
      } else {
        send(t().linkFail, mainKb(t()));
      }
      return null;
    }
    reset(s);
    send(t().welcome(escapeHtml(from.first_name || "")), mainKb(t()));
    return null;
  }

  if (text === "/cancel" || is(text, "btnCancel")) {
    reset(s);
    send(t().cancelled, mainKb(t()));
    return null;
  }
  if (is(text, "btnLang")) {
    s.lang = s.lang === "uz" ? "ru" : "uz";
    send(t().welcome(""), mainKb(t()));
    return null;
  }
  if (is(text, "btnOrder") || text === "/order") return askSize(db, s, send, t());
  if (is(text, "btnPrices") || text === "/prices") {
    send(pricesText(db, s.lang), mainKb(t()));
    return null;
  }
  if (is(text, "btnMy")) {
    const mine = db.orders.filter((o) => o.telegramChatId === chatId).slice(0, 5);
    if (!mine.length) {
      send(t().noOrders, mainKb(t()));
      return null;
    }
    const lines = mine.map((o) => {
      const packs = o.items.map((i) => `${i.size} × ${i.qty} ${i.unit[s.lang]}`).join(", ");
      const paid = o.paymentStatus === "paid" ? ` · ${t().paid}` : "";
      return `<b>№${o.number}</b> — ${packs} · ${formatPrice(o.total, s.lang)}\n${t().status[o.status]}${paid}`;
    });
    send(`${t().myTitle}\n\n${lines.join("\n\n")}`, mainKb(t()));
    return null;
  }
  if (is(text, "btnAddr")) {
    send(
      `📍 <b>${escapeHtml(company.address[s.lang])}</b>\n🕘 ${t().hours}: ${company.hours[s.lang]}\n\n<a href="${company.mapHref}">${t().map}</a>`,
      mainKb(t()),
    );
    return null;
  }
  if (is(text, "btnContact")) {
    send(
      `📞 ${company.phone}\n✈️ @${company.telegram}\n✉️ ${company.email}\n🌐 ${t().site}: ${SITE_URL.replace(/^https?:\/\//, "")}\n🕘 ${t().hours}: ${company.hours[s.lang]}`,
      mainKb(t()),
    );
    return null;
  }

  switch (s.step) {
    case "qty": {
      const n = Number(text.replace(/\s/g, ""));
      if (!Number.isInteger(n) || n < 1 || n > 100000) {
        send(t().badQty);
        return null;
      }
      return addQty(db, s, n, send, t());
    }
    case "phone": {
      const raw = m.contact?.phone_number || text;
      const phone = normalizePhone(raw);
      if (!phone) {
        send(t().badPhone);
        return null;
      }
      s.phone = phone;
      s.step = "car";
      send(t().askCar, cancelKb(t()));
      return null;
    }
    case "car": {
      const car = text.toUpperCase().slice(0, 20);
      if (car.length < 4) {
        send(t().askCar, cancelKb(t()));
        return null;
      }
      s.carNumber = car;
      s.step = "payment";
      const methods = availableMethods();
      send(t().askPay, {
        inline_keyboard: methods.map((pm) => [{ text: PAY_LABEL[pm][s.lang], callback_data: `pay:${pm}` }]),
      });
      return null;
    }
    case "company": {
      if (text.length < 2) {
        send(t().askCompany, cancelKb(t()));
        return null;
      }
      s.company = text.slice(0, 150);
      s.step = "inn";
      send(t().askInn, cancelKb(t()));
      return null;
    }
    case "inn": {
      const inn = text.replace(/\s/g, "");
      if (!/^\d{9}$/.test(inn)) {
        send(t().badInn);
        return null;
      }
      s.inn = inn;
      return askConfirm(db, s, send, t());
    }
  }

  send(t().unknown, mainKb(t()));
  return null;
}

/* ---------- Yordamchilar ---------- */
function qtyBtn(n: number) {
  return { text: String(n), callback_data: `q:${n}` };
}

/** Naqd pul va plastik karta qabul qilinmaydi: olib ketishda Click orqali, hozir Click/Payme yoki perechisleniye */
function availableMethods(): PaymentMethod[] {
  const online = onlineMethods();
  return [...(online.includes("click") ? (["pickup"] as const) : []), ...online, "transfer"];
}

function reset(s: BotSession) {
  s.step = "idle";
  s.cart = [];
  s.pendingProductId = undefined;
  s.payment = undefined;
  s.company = undefined;
  s.inn = undefined;
}

type Send = (text: string, kb?: Kb) => void;

function askSize(db: DB, s: BotSession, send: Send, t: Tx): null {
  s.step = "size";
  const rows = [...db.products]
    .filter((p) => p.inStock)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((p) => [{ text: `${p.size} — ${formatPrice(p.price, s.lang)} / ${p.unit[s.lang]}`, callback_data: `sz:${p.id}` }]);
  if (!rows.length) {
    send(s.lang === "uz" ? "Hozircha sotuvda mahsulot yo‘q. Menejerdan so‘rang: " + company.phone : "Сейчас нет товаров в наличии. Уточните у менеджера: " + company.phone);
    return null;
  }
  send(t.chooseSize, { inline_keyboard: rows });
  return null;
}

function addQty(db: DB, s: BotSession, n: number, send: Send, t: Tx): null {
  if (!s.pendingProductId || !Number.isInteger(n) || n < 1) return null;
  const line = s.cart.find((c) => c.productId === s.pendingProductId);
  if (line) line.qty += n;
  else s.cart.push({ productId: s.pendingProductId, qty: n });
  s.pendingProductId = undefined;
  s.step = "cart";
  send(cartText(db, s, t), {
    inline_keyboard: [
      [{ text: t.more, callback_data: "more" }],
      [{ text: t.checkout, callback_data: "checkout" }],
      [{ text: t.clear, callback_data: "clear" }],
    ],
  });
  return null;
}

function cartLines(db: DB, s: BotSession): { lines: string[]; total: number } {
  let total = 0;
  const pcs = s.lang === "uz" ? "dona" : "шт";
  const lines = s.cart.map((c) => {
    const p = db.products.find((x) => x.id === c.productId);
    if (!p) return "";
    const price = unitPrice(p, c.qty);
    total += price * c.qty;
    const pieces = p.packQty ? ` (${formatNumber(p.packQty * c.qty)} ${pcs})` : "";
    return `• ${escapeHtml(p.name[s.lang])} — ${c.qty} ${p.unit[s.lang]}${pieces} = ${formatPrice(price * c.qty, s.lang)}`;
  });
  return { lines: lines.filter(Boolean), total };
}

function cartText(db: DB, s: BotSession, t: Tx): string {
  const { lines, total } = cartLines(db, s);
  return `${t.cart}\n\n${lines.join("\n")}\n\n<b>${t.total}: ${formatPrice(total, s.lang)}</b>`;
}

function askConfirm(db: DB, s: BotSession, send: Send, t: Tx): null {
  if (!s.cart.length) {
    send(t.emptyCart, mainKb(t));
    s.step = "idle";
    return null;
  }
  s.step = "confirm";
  const { lines, total } = cartLines(db, s);
  const extra = s.payment === "transfer" ? `\n${t.companyL}: ${escapeHtml(s.company || "")} · STIR/ИНН: ${s.inn}` : "";
  send(
    [
      t.confirmTitle,
      "",
      lines.join("\n"),
      "",
      `<b>${t.total}: ${formatPrice(total, s.lang)}</b>`,
      "",
      `${t.phone}: ${s.phone}`,
      `${t.car}: ${escapeHtml(s.carNumber || "")}`,
      `${t.pay}: ${s.payment ? PAY_LABEL[s.payment][s.lang] : ""}${extra}`,
      `${t.pickup}: ${escapeHtml(company.address[s.lang])}`,
    ].join("\n"),
    { inline_keyboard: [[{ text: t.ok, callback_data: "ok" }, { text: t.cancel, callback_data: "no" }]] },
  );
  return null;
}

function finish(db: DB, s: BotSession, chatId: number, send: Send, t: Tx): Order | null {
  const cardOk = cardReady(db.settings.card);
  try {
    const order = createOrder(db, {
      lang: s.lang,
      name: s.name || "Telegram",
      phone: s.phone || "",
      carNumber: s.carNumber || "",
      payment: s.payment || availableMethods()[0],
      company: s.company || "",
      inn: s.inn || "",
      comment: "",
      items: s.cart,
      source: "telegram",
      telegramChatId: chatId,
    });
    reset(s);
    const online = order.payment === "click" || order.payment === "payme";
    if (online) {
      const name = order.payment === "click" ? "Click" : "Payme";
      send(
        s.lang === "uz"
          ? `🧾 <b>Buyurtma №${order.number} tayyor — endi to‘lang</b>\n\nPastdagi tugmani bosing: ${name} ilovasi ochiladi, summa tayyor yozilgan bo‘ladi.\n\n✅ To‘lov tushishi bilan shu yerga “To‘lov qabul qilindi” xabari keladi — boshqa hech narsa qilish shart emas.`
          : `🧾 <b>Заказ №${order.number} оформлен — осталось оплатить</b>\n\nНажмите кнопку ниже: откроется ${name} с готовой суммой.\n\n✅ Как только оплата поступит, сюда придёт сообщение «Оплата получена» — больше ничего делать не нужно.`,
        mainKb(t),
      );
    } else if (order.payment === "pickup") {
      send(
        s.lang === "uz"
          ? `✅ <b>Buyurtma №${order.number} qabul qilindi!</b>\n\nHozir hech narsa to‘lash shart emas. Menejerimiz tez orada bog‘lanadi. Buyurtma tayyor bo‘lganda shu yerga “Olib ketishingiz mumkin” xabarini yuboramiz.\n\n💳 To‘lov — omborda, mahsulotni olayotganda: telefoningizdan Click orqali (pastdagi tugma). Naqd pul qabul qilinmaydi.\n\n⚠️ “Olib ketishingiz mumkin” xabari kelmaguncha yo‘lga chiqmang.`
          : `✅ <b>Заказ №${order.number} принят!</b>\n\nСейчас ничего платить не нужно. Менеджер скоро свяжется с вами. Когда заказ будет готов, мы напишем сюда «Можно забирать».\n\n💳 Оплата — на складе при получении: с вашего телефона через Click (кнопка ниже). Наличные не принимаются.\n\n⚠️ Не выезжайте, пока не придёт сообщение «Можно забирать».`,
        mainKb(t),
      );
      send(s.lang === "uz" ? "📄 Buyurtma sahifasi — omborda shu yerdan Click orqali to‘laysiz:" : "📄 Страница заказа — на складе оплатите отсюда через Click:", {
        inline_keyboard: [[{ text: s.lang === "uz" ? "📄 Buyurtma va to‘lov" : "📄 Заказ и оплата", url: `${SITE_URL}${payPageUrl(order, s.lang)}` }]],
      });
    } else {
      send(t.done(order.number), mainKb(t));
    }
    if (order.payment === "card" && cardOk) {
      send(s.lang === "uz" ? "💳 Karta raqami va chekni yuklash:" : "💳 Номер карты и загрузка чека:", {
        inline_keyboard: [[{ text: s.lang === "uz" ? "💳 Karta raqami / chek" : "💳 Номер карты / чек", url: `${SITE_URL}${payPageUrl(order, s.lang)}` }]],
      });
    }
    if (order.payment === "transfer") {
      send(s.lang === "uz" ? "🧾 To‘lov uchun hisob va rekvizitlar:" : "🧾 Счёт и реквизиты для оплаты:", {
        inline_keyboard: [[{ text: s.lang === "uz" ? "🧾 Hisobni ochish" : "🧾 Открыть счёт", url: `${SITE_URL}${payPageUrl(order, s.lang)}` }]],
      });
    }
    if (online) {
      const name = order.payment === "click" ? "Click" : "Payme";
      const pay = order.payment === "click" ? clickCheckoutUrl(order, s.lang) : paymeCheckoutUrl(order, s.lang);
      send(`💳 <b>${formatPrice(order.total, s.lang)}</b>`, {
        inline_keyboard: [
          [{ text: s.lang === "uz" ? `📱 ${name} orqali to‘lash` : `📱 Оплатить через ${name}`, url: pay }],
          [{ text: s.lang === "uz" ? "📄 Buyurtma holati" : "📄 Статус заказа", url: `${SITE_URL}${payPageUrl(order, s.lang)}` }],
        ],
      });
    }
    return order;
  } catch (err) {
    if (err instanceof OutOfStockError) {
      s.cart = s.cart.filter((c) => !err.productIds.includes(c.productId));
      s.step = "idle";
      send(
        (s.lang === "uz" ? "⚠️ Hozircha mavjud emas, savatdan olib tashlandi: " : "⚠️ Сейчас нет в наличии, удалено из корзины: ") +
          err.names.map(escapeHtml).join(", "),
        mainKb(t),
      );
      return null;
    }
    reset(s);
    send(t.emptyCart, mainKb(t));
    return null;
  }
}

function pricesText(db: DB, lang: Lang): string {
  const t = T[lang];
  const rows = [...db.products]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((p) => {
      const piece = p.piecePrice ? `${t.perPiece}: ${formatPrice(p.piecePrice, lang)}\n` : "";
      const sold = p.inStock ? "" : lang === "uz" ? " — <i>hozircha yo‘q</i>" : " — <i>нет в наличии</i>";
      return `<b>${escapeHtml(p.name[lang])}</b>${sold}\n${piece}${t.perPack}: <b>${formatPrice(p.price, lang)}</b>`;
    });
  return `${t.pricesTitle}\n\n${rows.join("\n\n")}`;
}

/* ---------- Kartaga o'tkazma chekini tasdiqlash (guruhda) ---------- */
async function handleReceiptDecision(cb: TgCallback): Promise<void> {
  const group = process.env.TELEGRAM_CHAT_ID;
  const msg = cb.message;
  const answer = (text: string) => tgCall("answerCallbackQuery", { callback_query_id: cb.id, text, show_alert: false });
  if (!group || !msg || (String(msg.chat.id) !== String(group) && String(msg.chat.id) !== chatIdFix(group))) {
    await answer("Ruxsat yo‘q");
    return;
  }
  const [, action, orderId] = (cb.data || "").split(":");
  const who = escapeHtml([cb.from.first_name, cb.from.last_name].filter(Boolean).join(" ") || "menejer");
  let result: { order: Order; changed: boolean } | null = null;
  await mutate((db) => {
    const o = db.orders.find((x) => x.id === orderId);
    if (!o) return;
    if (o.paymentStatus === "paid") {
      result = { order: { ...o }, changed: false };
      return;
    }
    if (action === "ok") {
      o.paymentStatus = "paid";
      o.paidAt = new Date().toISOString();
      if (o.receipt) o.receipt.status = "ok";
    } else {
      o.paymentStatus = "unpaid";
      if (o.receipt) o.receipt.status = "rejected";
    }
    result = { order: { ...o }, changed: true };
  });
  const r = result as { order: Order; changed: boolean } | null;
  if (!r) {
    await answer("Buyurtma topilmadi");
    return;
  }
  const o = r.order;
  const isText = !msg.caption && typeof msg.text === "string";
  const base = (msg.caption || msg.text || "").split("\n").slice(0, 3).map(escapeHtml).join("\n");
  if (!r.changed) {
    await answer("Bu buyurtma allaqachon to‘langan");
  } else if (action === "ok") {
    await answer("To‘landi deb belgilandi");
    await notifyPaid(o);
  } else {
    await answer("Rad etildi, mijozga xabar berildi");
    await notifyReceiptRejected(o);
  }
  const status = o.paymentStatus === "paid" ? `✅ <b>To‘landi</b> — ${who}` : `❌ <b>Pul tushmadi</b> — ${who}`;
  await tgCall(isText ? "editMessageText" : "editMessageCaption", {
    chat_id: msg.chat.id,
    message_id: msg.message_id,
    [isText ? "text" : "caption"]: `${base}\n\n${status}`,
    parse_mode: "HTML",
    reply_markup: { inline_keyboard: [] },
  });
}
