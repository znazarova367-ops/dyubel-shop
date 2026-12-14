import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategories, getProducts } from "@/lib/db";
import { isLang, type Lang, type Product } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { SITE_URL } from "@/lib/config";
import { formatNumber } from "@/lib/format";
import { EXTRA_MM, lengthOf } from "@/lib/calc";
import { CatalogView } from "@/components/site/CatalogView";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ q?: string | string[]; cat?: string | string[] }>;
};

/** Eng arzon 1 dona narxi (bo'lmasa — eng arzon pachka) */
function minPiece(products: Product[]): number {
  const pieces = products.map((p) => p.piecePrice).filter((x): x is number => x != null && x > 0);
  return pieces.length ? Math.min(...pieces) : products.length ? Math.min(...products.map((p) => p.price)) : 0;
}

/**
 * Katalog — saytning asosiy "sotuv" sahifasi qidiruv uchun.
 * Sarlavha va matnda odamlar qidiradigan nomlar: дюбель-зонтик, тарельчатый дюбель, дюбель-гриб, дюбель для утеплителя…
 */
const T = {
  uz: {
    title: (p: number) => (p ? `Dyubel-zont Toshkentda — narxi ${formatNumber(p)} so‘mdan` : "Dyubel-zont Toshkentda — narxlar"),
    description:
      "Issiqlik izolyatsiyasi uchun dyubel-zontlar (tarelkali dyubel) 8×135, 8×155, 8×185, metall mix bilan. Pachkada 500 dona. Toshkentda olib ketish, onlayn buyurtma.",
    h1: "Dyubel-zont — tarelkali dyubel",
    lead: "Tosh paxta va penoplast plitalari uchun metall mixli dyubellar. Faqat pachkada sotiladi: 1 pachkada 500 dona dyubel va 500 dona mix.",
    h2a: "Qaysi dyubel-zontni tanlash kerak?",
    pa: "Dyubel-zont (tarelkali dyubel, «zontik», «qo‘ziqorin» dyubel) issiqlik izolyatsiyasi plitalarini devorga mahkamlaydi. Uzunligi plita qalinligiga qarab tanlanadi: plita qalinligi + yelim qatlami (~10 mm) + devorga kirish (~50 mm).",
    upTo: (n: number) => `izolyatsiya ${n} mm gacha`,
    calc: "Nechta pachka kerakligini kalkulyator hisoblab beradi",
    h2b: "Narxi va qayerdan olish mumkin",
    pb: "Narxlar 1 dona va 1 pachka (500 dona) uchun ko‘rsatilgan, metall mix narxga kiradi. To‘lov: Click orqali — oldindan yoki mahsulotni olib ketishda omborda; kompaniyalar uchun pul o‘tkazish (perechisleniye) va hisob-faktura. Naqd pul qabul qilinmaydi. Olib ketish: Toshkent, Yakkasaroy tumani, Bobur ko‘chasi 72-74B — yetkazib berish yo‘q.",
    ws: "Quruvchilar va do‘konlar uchun ulgurji narx",
    guide: "Dyubel-zontni qanday o‘rnatish kerak",
  },
  ru: {
    title: (p: number) => (p ? `Дюбель-зонтик в Ташкенте — цена от ${formatNumber(p)} сум` : "Дюбель-зонтик в Ташкенте — цены"),
    description:
      "Дюбели-зонтики (тарельчатые дюбели) для утеплителя 8×135, 8×155, 8×185 с металлическим гвоздём. Пачка 500 шт. Самовывоз в Ташкенте, заказ онлайн.",
    h1: "Дюбель-зонтик — тарельчатый дюбель для утеплителя",
    lead: "Дюбели с металлическим гвоздём для минваты и пенопласта. Продаются только пачками: в пачке 500 дюбелей и 500 гвоздей.",
    h2a: "Какой дюбель-зонтик выбрать?",
    pa: "Дюбель-зонтик (его также называют тарельчатым дюбелем, дюбелем-грибом или дюбелем для утеплителя) крепит плиты минеральной ваты и пенопласта к стене. Длину выбирают по толщине утеплителя: толщина плиты + слой клея (~10 мм) + заглубление в стену (~50 мм).",
    upTo: (n: number) => `утеплитель до ${n} мм`,
    calc: "Сколько пачек нужно — посчитает калькулятор",
    h2b: "Цена и где купить",
    pb: "Цены указаны за штуку и за пачку (500 шт), металлический гвоздь входит в цену. Оплата: через Click — заранее или при получении на складе; для компаний — перечисление и счёт-фактура. Наличные не принимаются. Самовывоз: Ташкент, Яккасарайский район, ул. Бабура, 72-74Б — доставки нет.",
    ws: "Оптовые цены для строителей и магазинов",
    guide: "Как монтировать дюбель-зонтик",
  },
} satisfies Record<Lang, unknown>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const products = await getProducts().catch(() => [] as Product[]);
  const t = T[lang];
  return { title: t.title(minPiece(products)), description: t.description, alternates: pageAlternates(lang, "/catalog") };
}

export default async function CatalogPage({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const sp = await searchParams;
  const t = T[lang];
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const q = typeof sp.q === "string" ? sp.q.slice(0, 100) : "";
  const catRaw = typeof sp.cat === "string" ? sp.cat : "";
  const cat = categories.some((c) => c.id === catRaw) ? catRaw : "";
  const dowels = products.filter((p) => lengthOf(p) > 0).sort((a, b) => lengthOf(a) - lengthOf(b));
  const sum = (n: number) => (lang === "uz" ? `${formatNumber(n)} so‘m` : `${formatNumber(n)} сум`);

  // Google uchun mahsulotlar ro'yxati
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: t.h1,
    itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/${lang}/product/${p.slug}`, name: p.name[lang] })),
  };

  return (
    <div className={`${ui.container} py-10 sm:py-14`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList).replace(/</g, "\\u003c") }} />
      <div className="mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{t.h1}</h1>
        <p className="max-w-3xl text-muted">{t.lead}</p>
      </div>
      <CatalogView key={`${q}|${cat}`} products={products} categories={categories} lang={lang} initialQ={q} initialCat={cat} />

      <section className={`${ui.card} mt-12 grid gap-8 p-6 sm:p-9 lg:grid-cols-2`} aria-label={t.h2a}>
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-black tracking-tight">{t.h2a}</h2>
          <p className="leading-relaxed text-ink/80">{t.pa}</p>
          {dowels.length > 0 && (
            <ul className="flex flex-col gap-2">
              {dowels.map((p) => (
                <li key={p.id}>
                  <Link href={`/${lang}/product/${p.slug}`} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-2xl bg-brand-blue-50 px-4 py-3 hover:bg-brand-blue-100">
                    <b className="text-lg font-black text-brand-blue">{p.size}</b>
                    <span className="font-semibold">{t.upTo(lengthOf(p) - EXTRA_MM)}</span>
                    {p.piecePrice ? <span className="ml-auto text-sm font-bold text-muted">{sum(p.piecePrice)} / {lang === "uz" ? "dona" : "шт"}</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link href={`/${lang}/calculator`} className="font-bold text-brand-blue hover:underline">
            {t.calc} →
          </Link>
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-black tracking-tight">{t.h2b}</h2>
          <p className="leading-relaxed text-ink/80">{t.pb}</p>
          <Link href={`/${lang}/wholesale`} className="font-bold text-brand-blue hover:underline">
            {t.ws} →
          </Link>
          <Link href={`/${lang}/guide`} className="font-bold text-brand-blue hover:underline">
            {t.guide} →
          </Link>
        </div>
      </section>
    </div>
  );
}
