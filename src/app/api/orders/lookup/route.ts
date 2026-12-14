import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { allow } from "@/lib/rateLimit";
import type { Order } from "@/lib/types";

export const runtime = "nodejs";

function summary(o: Order) {
  return {
    id: o.id,
    token: o.token,
    number: o.number,
    createdAt: o.createdAt,
    status: o.status,
    payment: o.payment,
    paymentStatus: o.paymentStatus ?? "unpaid",
    total: o.total,
    items: o.items.map((i) => ({ name: i.name, qty: i.qty, unit: i.unit, size: i.size })),
  };
}

const digits = (s: unknown) => String(s ?? "").replace(/\D/g, "");

/**
 * 1) { orders: [{id, token}] } — shu qurilmadagi buyurtmalar holati
 * 2) { number, phone } — boshqa qurilmadan buyurtmani topish (raqam + telefon)
 */
export async function POST(req: Request) {
  const b = ((await req.json().catch(() => null)) ?? {}) as { orders?: { id?: string; token?: string }[]; number?: unknown; phone?: unknown };
  const db = await readDB();

  if (Array.isArray(b.orders)) {
    if (!allow(req, "lookup-list", 60)) return NextResponse.json({ error: "rate" }, { status: 429 });
    const wanted = b.orders.slice(0, 50);
    const found = wanted
      .map((w) => db.orders.find((o) => o.id === w?.id && o.token && o.token === w?.token))
      .filter((o): o is Order => !!o)
      .map(summary);
    return NextResponse.json({ ok: true, orders: found });
  }

  if (!allow(req, "lookup-find", 8)) return NextResponse.json({ error: "rate" }, { status: 429 });
  const num = Number(digits(b.number));
  const phone = digits(b.phone).slice(-9);
  if (!num || phone.length !== 9) return NextResponse.json({ error: "input" }, { status: 400 });
  const o = db.orders.find((x) => x.number === num && digits(x.customer.phone).slice(-9) === phone);
  if (!o || !o.token) return NextResponse.json({ error: "notfound" }, { status: 404 });
  return NextResponse.json({ ok: true, order: summary(o) });
}
