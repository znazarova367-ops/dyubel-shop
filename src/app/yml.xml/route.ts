import { getCategories, getProducts } from "@/lib/db";
import { company, SITE_URL } from "@/lib/config";
import { formatNumber } from "@/lib/format";
import { isLang, type Lang, type Product } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Yandex uchun mahsulotlar fayli (YML): https://dyubel.shop/yml.xml (ruscha, asosiy) va /yml.xml?lang=uz.
 * Yandex Товары / Direct shu manzilni o'zi o'qiydi. Narx va "bor/yo'q" bazadan — admin panelda o'zgartirilsa, faylda ham o'zgaradi.
 * Sotuv birligi — pachka (narx pachka uchun), yetkazib berish yo'q, faqat olib ketish.
 */

const esc = (s: string) =>
  s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
const cdata = (s: string) => `<![CDATA[${s.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;

/** Shaffof PNG o'rniga oq fonli JPG (Yandex shaffof fonni qora ko'rsatishi mumkin) */
const FEED_IMG: Record<string, string> = {
  "/images/dowel-stand.png": "/images/feed/dowel-stand.jpg",
  "/images/dowel-lying.png": "/images/feed/dowel-lying.jpg",
  "/images/dowel-detail.png": "/images/feed/dowel-detail.jpg",
};
const abs = (src: string) => (src.startsWith("http") ? src : `${SITE_URL}${FEED_IMG[src] ?? src}`);

/** Toshkent vaqti, RFC 3339 (+05:00) */
function nowTashkent(): string {
  const d = new Date(Date.now() + 5 * 3600 * 1000);
  return d.toISOString().replace(/\.\d{3}Z$/, "+05:00");
}

function offerName(p: Product, lang: Lang): string {
  if (!p.packQty) return p.name[lang];
  return lang === "ru" ? `${p.name.ru} с металлическим гвоздём, пачка ${p.packQty} шт` : `${p.name.uz} metall mix bilan, pachka ${p.packQty} dona`;
}

function offerDescription(p: Product, lang: Lang): string {
  const parts = [p.description[lang].trim()];
  if (p.piecePrice && p.packQty) {
    parts.push(
      lang === "ru"
        ? `Цена за штуку — ${formatNumber(p.piecePrice)} сум, за пачку (${p.packQty} шт) — ${formatNumber(p.price)} сум.`
        : `Donasi — ${formatNumber(p.piecePrice)} so‘m, pachkasi (${p.packQty} dona) — ${formatNumber(p.price)} so‘m.`,
    );
  }
  parts.push(lang === "ru" ? "Самовывоз: Ташкент, Яккасарайский р-н, ул. Бабура, 72-74Б. Доставки нет." : "Olib ketish: Toshkent, Yakkasaroy tumani, Bobur ko‘chasi 72-74B. Yetkazib berish yo‘q.");
  return parts.join("\n\n");
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("lang") || "ru";
  const lang: Lang = isLang(q) ? q : "ru";

  let products: Product[];
  let cats: Awaited<ReturnType<typeof getCategories>>;
  try {
    [products, cats] = await Promise.all([getProducts(), getCategories()]);
  } catch {
    // Eski narx bilan fayl berishdan ko'ra, Yandex keyinroq qayta o'qigani yaxshi
    return new Response("Temporarily unavailable", { status: 503, headers: { "Retry-After": "600" } });
  }

  // YML'da kategoriya raqami butun son bo'lishi kerak
  const catNum = new Map(cats.map((c, i) => [c.id, i + 1]));
  const offers = products.filter((p) => catNum.has(p.categoryId) && p.price > 0);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<yml_catalog date="${nowTashkent()}">
  <shop>
    <name>${esc(company.siteName)}</name>
    <company>${esc(company.legalName)}</company>
    <url>${SITE_URL}/${lang}</url>
    <email>${esc(company.email)}</email>
    <currencies>
      <currency id="UZS" rate="1"/>
    </currencies>
    <categories>
${cats.map((c) => `      <category id="${catNum.get(c.id)}">${esc(c.name[lang])}</category>`).join("\n")}
    </categories>
    <offers>
${offers
  .map((p) => {
    const params = p.specs
      .filter((s) => s.label[lang] && s.value[lang])
      .map((s) => `        <param name="${esc(s.label[lang])}">${esc(s.value[lang])}</param>`)
      .join("\n");
    const pics = p.images.slice(0, 10).map((src) => `        <picture>${esc(abs(src))}</picture>`).join("\n");
    return `      <offer id="${esc(p.sku || p.id)}" available="${p.inStock ? "true" : "false"}">
        <name>${esc(offerName(p, lang))}</name>
        <vendor>${esc(company.name)}</vendor>
        <vendorCode>${esc(p.sku)}</vendorCode>
        <url>${SITE_URL}/${lang}/product/${encodeURIComponent(p.slug)}</url>
        <price>${Math.round(p.price)}</price>
        <currencyId>UZS</currencyId>
        <categoryId>${catNum.get(p.categoryId)}</categoryId>
${pics}
        <delivery>false</delivery>
        <pickup>true</pickup>
        <store>true</store>
        <description>${cdata(offerDescription(p, lang))}</description>
        <sales_notes>${esc(lang === "ru" ? "Продаётся пачками. Оплата: Click, перечисление" : "Pachkada sotiladi. To‘lov: Click, perechisleniye")}</sales_notes>
${params}
      </offer>`;
  })
  .join("\n")}
    </offers>
  </shop>
</yml_catalog>
`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=900",
    },
  });
}
