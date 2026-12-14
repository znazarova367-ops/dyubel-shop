import { NextResponse } from "next/server";
import { runReceiptReminders } from "@/lib/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Server ishlayotganini tekshirish uchun (Render health check bir necha soniyada bir chaqiradi).
 * Bazaga tegmaydi: aks holda Neon bazasi hech qachon uxlamaydi va bepul tarifning oylik limiti
 * (100 CU-soat) oy o'rtasida tugab qoladi. Chek eslatmalari faqat tekshirilmagan chek bo'lsa bazaga murojaat qiladi.
 */
export async function GET() {
  await runReceiptReminders().catch(() => {});
  return NextResponse.json({ ok: true });
}
