import { NextResponse, type NextRequest } from "next/server";

/**
 * Asosiy domen (NEXT_PUBLIC_SITE_URL, masalan https://dyubel.shop) ulangandan keyin
 * eski *.onrender.com manziliga kirganlarni 301 bilan asosiy domenga o'tkazadi —
 * Google faqat bitta manzilni ko'rsatishi uchun.
 *
 * /api/* yo'naltirilmaydi: Click/Payme to'lov so'rovlari va Telegram webhook eski manzilda ham ishlayveradi.
 * NEXT_PUBLIC_SITE_URL hali onrender manzili bo'lsa, hech narsa qilmaydi.
 */
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
let siteHost = "";
try {
  siteHost = SITE ? new URL(SITE).host : "";
} catch {
  siteHost = "";
}

export function middleware(req: NextRequest) {
  if (!siteHost || siteHost.endsWith(".onrender.com")) return NextResponse.next();
  const host = (req.headers.get("x-forwarded-host") || req.headers.get("host") || "").split(",")[0].trim().toLowerCase();
  // Eski manzillar: *.onrender.com va woolstone.uz (shop.woolstone.uz ham) — hammasi asosiy domenga
  const old = host.endsWith(".onrender.com") || host === "woolstone.uz" || host.endsWith(".woolstone.uz");
  if (!old || host === siteHost) return NextResponse.next();
  const { pathname, search } = req.nextUrl;
  // Bosh manzil to'g'ridan-to'g'ri /uz ga (ikki marta yo'naltirmaslik uchun)
  return NextResponse.redirect(`${SITE}${pathname === "/" ? "/uz" : pathname}${search}`, 301);
}

export const config = {
  matcher: ["/((?!api/|_next/).*)"],
};
