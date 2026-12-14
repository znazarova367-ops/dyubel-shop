import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { mutate } from "@/lib/db";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/types";
import { bool, str } from "@/lib/validate";
import { notifyCustomer, notifyPaid } from "@/lib/orders";

export const runtime = "nodejs";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  try {
    let changedTo: OrderStatus | null = null;
    let snapshot: Order | null = null;
    let becamePaid = false;
    const order = await mutate((db) => {
      const o = db.orders.find((x) => x.id === id);
      if (!o) throw new Error("Buyurtma topilmadi");
      if ("status" in body) {
        const s = str(body.status);
        if (!(ORDER_STATUSES as readonly string[]).includes(s)) throw new Error("Status noto‘g‘ri");
        if (o.status !== s) changedTo = s as OrderStatus;
        o.status = s as OrderStatus;
      }
      if ("adminNote" in body) o.adminNote = str(body.adminNote, 2000);
      // Menejer naqd/karta/perechisleniye to'lovini qo'lda belgilaydi
      if ("paid" in body) {
        const paid = bool(body.paid);
        if (paid && o.paymentStatus !== "paid") becamePaid = true;
        o.paymentStatus = paid ? "paid" : o.payment === "click" || o.payment === "payme" ? "pending" : "unpaid";
        o.paidAt = paid ? new Date().toISOString() : null;
      }
      snapshot = { ...o };
      return o;
    });

    // Menejer to'lovni qo'lda belgilasa — mijozga "to'lov qabul qilindi, hali kelmang" xabari
    if (becamePaid && snapshot && changedTo !== "shipping") await notifyPaid(snapshot);

    // Holat o'zgargan bo'lsa — mijozga xabar (Telegram bog'langan bo'lsa yoki SMS sozlangan bo'lsa)
    const notifyFlag = body.notify === undefined ? true : bool(body.notify);
    if (changedTo && snapshot && notifyFlag) {
      const log = await notifyCustomer(snapshot, changedTo);
      if (log && log.length) {
        const updated = await mutate((db) => {
          const o = db.orders.find((x) => x.id === id);
          if (o) o.notifications = [...(o.notifications ?? []), ...log];
          return o;
        });
        return NextResponse.json({ ok: true, order: updated, notified: log });
      }
    }
    return NextResponse.json({ ok: true, order, notified: [] });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Xatolik" }, { status: 400 });
  }
}
