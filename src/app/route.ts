import { company, SITE_URL, verificationCode } from "@/lib/config";
import { runReceiptReminders } from "@/lib/orders";

export const runtime = "nodejs";

export const dynamic = "force-dynamic";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * Bosh manzil (/) — hammani doimiy (301) yo'naltirish bilan /uz ga o'tkazadi.
 * Avval bu yerda kichik HTML sahifa bor edi; Google uni alohida sahifa deb, /uz o'rniga "/" ni asl (canonical) deb tanlab olgan edi.
 * 301 dan keyin Google bosh sahifa sifatida /uz ni ko'rsatadi. (Tasdiqlash meta-teglari /uz da ham bor.)
 *
 * UptimeRobot (har 5 daqiqada tekshiradi) uchungina kichik sahifa qaytariladi: u yo'naltirishga ergashsa,
 * har safar to'liq sahifa chizilib, bazaga murojaat bo'lardi va Neon limiti tez tugardi.
 */
export async function GET(req: Request) {
  // UptimeRobot har 5 daqiqada shu manzilni tekshiradi — chek eslatmalari ham shu payt yuboriladi
  await runReceiptReminders().catch(() => {});
  if (!/uptimerobot/i.test(req.headers.get("user-agent") || "")) {
    const search = new URL(req.url).search;
    return new Response(null, { status: 301, headers: { Location: `${SITE_URL}/uz${search}` } });
  }
  const g = verificationCode(process.env.GOOGLE_SITE_VERIFICATION);
  const y = verificationCode(process.env.YANDEX_VERIFICATION);
  const html = `<!doctype html><html lang="uz"><head><meta charset="utf-8">
<title>${esc(company.siteName)} — dyubel-zont arzon narx, onlayn buyurtma</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
${g ? `<meta name="google-site-verification" content="${esc(g)}">` : ""}
${y ? `<meta name="yandex-verification" content="${esc(y)}">` : ""}
<link rel="canonical" href="/uz">
<meta name="description" content="Woolstone: issiqlik izolyatsiyasi uchun dyubel-zontlar 8×135, 8×155, 8×185. Pachkada 500 dona, metall mix bilan. Toshkent, Yakkasaroy.">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(company.siteName)}">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: company.siteName, alternateName: [new URL(SITE_URL).hostname, "Woolstone"], url: `${SITE_URL}/` }).replace(/</g, "\\u003c")}</script>
<meta property="og:title" content="${esc(company.siteName)} — dyubel-zont arzon narx, onlayn buyurtma">
<meta property="og:description" content="Issiqlik izolyatsiyasi uchun dyubel-zontlar 8×135, 8×155, 8×185. Metall mix bilan komplekt. Toshkent, Yakkasaroy.">
<meta property="og:image" content="${SITE_URL}/images/og-uz.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0; url=/uz">
</head><body><script>location.replace("/uz")</script><a href="/uz">Woolstone</a></body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
