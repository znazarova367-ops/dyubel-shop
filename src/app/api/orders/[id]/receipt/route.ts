import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { mutate, readDB, saveUpload } from "@/lib/db";
import { markReceiptPending, sendReceiptToGroup } from "@/lib/orders";
import { allow } from "@/lib/rateLimit";
import { bankReady, cardReady, type Order } from "@/lib/types";

export const runtime = "nodejs";

const EXT: Record<string, string> = { "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp", "application/pdf": ".pdf" };
const MAX = 8 * 1024 * 1024;

/** Mijoz kartaga o'tkazma chekini yuklaydi (buyurtma tokeni bilan) */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!allow(req, "receipt", 6)) return NextResponse.json({ error: "rate" }, { status: 429 });
  const { id } = await params;
  const form = await req.formData().catch(() => null);
  const token = String(form?.get("t") ?? "");
  const file = form?.get("file");
  if (!file || typeof file === "string") return NextResponse.json({ error: "file" }, { status: 400 });
  const ext = EXT[file.type];
  if (!ext) return NextResponse.json({ error: "type" }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: "size" }, { status: 400 });

  const db = await readDB();
  const found = db.orders.find((o) => o.id === id && o.token === token);
  if (!found) return NextResponse.json({ error: "notfound" }, { status: 404 });
  const okMethod = (found.payment === "card" && cardReady(db.settings.card)) || (found.payment === "transfer" && bankReady(db.settings.bank));
  if (!okMethod) return NextResponse.json({ error: "method" }, { status: 400 });
  if (found.status === "cancelled" || found.paymentStatus === "paid") return NextResponse.json({ error: "closed" }, { status: 400 });

  const data = Buffer.from(await file.arrayBuffer());
  const name = `rc_${randomUUID()}${ext}`;
  await saveUpload(name, file.type, data);

  let order: Order | null = null;
  await mutate((d) => {
    const o = d.orders.find((x) => x.id === id);
    if (!o) return;
    o.receipt = { file: name, type: file.type, at: new Date().toISOString(), status: "review" };
    o.paymentStatus = "review";
    order = { ...o };
  });
  markReceiptPending();
  if (order) await sendReceiptToGroup(order, { data, name: `chek-${(order as Order).number}${ext}`, type: file.type });
  return NextResponse.json({ ok: true });
}
