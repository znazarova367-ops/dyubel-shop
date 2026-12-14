import { NextResponse } from "next/server";
import { mutate, readDB } from "@/lib/db";
import { bankReady, cardReady } from "@/lib/types";
import { isLang, PAYMENT_METHODS, type PaymentMethod } from "@/lib/types";
import { int, normalizePhone, str } from "@/lib/validate";
import { createOrder, notifyNewOrder, OutOfStockError } from "@/lib/orders";
import { clickCheckoutUrl, onlineMethods, payPageUrl, paymeCheckoutUrl } from "@/lib/payments";
import { botStartLink } from "@/lib/bot-config";
import { allow } from "@/lib/rateLimit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!allow(req, "order", 8)) {
    return NextResponse.json({ error: "Juda ko‘p so‘rov. Birozdan so‘ng urinib ko‘ring." }, { status: 429 });
  }
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  // Bot tuzog'i (honeypot): odam bu maydonni ko'rmaydi
  if (str(body.website)) return NextResponse.json({ ok: true, number: 0 });

  const lang = isLang(str(body.lang)) ? (str(body.lang) as "uz" | "ru") : "uz";
  const name = str(body.name, 100);
  const phone = normalizePhone(body.phone);
  if (!name) return NextResponse.json({ error: "name" }, { status: 400 });
  if (!phone) return NextResponse.json({ error: "phone" }, { status: 400 });
  const carNumber = str(body.carNumber, 20).toUpperCase();
  if (!carNumber) return NextResponse.json({ error: "carNumber" }, { status: 400 });

  // Saytda: olib ketishda Click orqali, hozir Click/Payme (ulangan bo'lsa) va perechisleniye. Naqd va plastik karta saytdan olinmaydi.
  const online = onlineMethods();
  let payment = str(body.payment) as PaymentMethod;
  if (!(PAYMENT_METHODS as readonly string[]).includes(payment) || payment === "cash" || payment === "card") payment = online[0] ?? "transfer";
  if ((payment === "click" || payment === "payme") && !online.includes(payment)) payment = online[0] ?? "transfer";
  // Olib ketishda to'lov faqat Click orqali — Click ulanmagan bo'lsa bu usul yo'q
  if (payment === "pickup" && !online.includes("click")) payment = online[0] ?? "transfer";

  const companyName = str(body.company, 150);
  const inn = str(body.inn, 20).replace(/\s/g, "");
  if (payment === "transfer" && (!companyName || !/^\d{9}$/.test(inn))) {
    return NextResponse.json({ error: "company" }, { status: 400 });
  }

  const rawItems = Array.isArray(body.items) ? body.items.slice(0, 100) : [];
  const items = rawItems
    .map((raw) => {
      const r = (raw ?? {}) as Record<string, unknown>;
      return { productId: str(r.productId, 100), qty: int(r.qty, { min: 1, max: 10_000_000 }) ?? 0 };
    })
    .filter((i) => i.productId && i.qty > 0);
  if (items.length === 0) return NextResponse.json({ error: "empty" }, { status: 400 });

  try {
    const order = await mutate((db) =>
      createOrder(db, {
        lang,
        name,
        phone,
        carNumber,
        payment,
        company: companyName,
        inn,
        comment: str(body.comment, 1000),
        items,
        source: "site",
      }),
    );
    const online = order.payment === "click" || order.payment === "payme";
    // Onlayn to'lovda buyurtma guruhga faqat pul tushgandan keyin yuboriladi
    if (!online) await notifyNewOrder(order);
    const settings = (await readDB()).settings;
    const transfer = order.payment === "transfer" && bankReady(settings.bank);
    const cardPay = order.payment === "card" && cardReady(settings.card);
    return NextResponse.json({
      ok: true,
      id: order.id,
      token: order.token,
      number: order.number,
      total: order.total,
      payUrl: payPageUrl(order, lang),
      checkoutUrl: order.payment === "click" ? clickCheckoutUrl(order, lang) : order.payment === "payme" ? paymeCheckoutUrl(order, lang) : null,
      payKind: transfer ? "transfer" : cardPay ? "card" : online ? "online" : order.payment === "pickup" ? "pickup" : "status",
      trackUrl: botStartLink(`o${order.number}_${order.token}`),
    });
  } catch (err) {
    if (err instanceof Error && err.message === "NO_ITEMS") {
      return NextResponse.json({ error: "empty" }, { status: 400 });
    }
    if (err instanceof OutOfStockError) {
      return NextResponse.json({ error: "out_of_stock", productIds: err.productIds }, { status: 409 });
    }
    console.error(err);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
