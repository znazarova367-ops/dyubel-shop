import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Uyg'oq tutish uchun eng yengil manzil (UptimeRobot har 5 daqiqada chaqiradi).
 * Bepul Render 15 daqiqa so'rov kelmasa uxlaydi va uyg'onishiga ~1 daqiqa ketadi — Click to'lov so'rovi kutib qolmasin.
 * Bazaga murojaat qilmaydi: Neon bepul tarifining oylik hisoblash limitini sarflamaydi.
 */
export function GET() {
  return NextResponse.json({ ok: true, t: Date.now() }, { headers: { "Cache-Control": "no-store" } });
}

export function HEAD() {
  return new Response(null, { status: 200, headers: { "Cache-Control": "no-store" } });
}
