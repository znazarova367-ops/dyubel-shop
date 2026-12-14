import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategories, getProductBySlug, getProducts, getPublicContent } from "@/lib/db";
import { isLang } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { company, SITE_URL } from "@/lib/config";
import { formatNumber } from "@/lib/format";
import type { Lang, Product } from "@/lib/types";
import { Gallery } from "@/components/site/Gallery";
import { BuyBox } from "@/components/site/BuyBox";
import { ProductCard } from "@/components/site/ProductCard";
import { ArrowLeftIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string; slug: string }> };

/** Qidiruvda ko'rinadigan sarlavha: nom + narx (odamlar "dyubel narxi" deb qidiradi) */
function productTitle(p: Product, lang: Lang): string {
  const price = p.piecePrice ?? p.price;
  const unit = p.piecePrice ? (lang === "uz" ? "dona" : "шт") : p.unit[lang];
  return lang === "uz" ? `${p.name.uz} — narxi ${formatNumber(price)} so‘m/${unit}` : `${p.name.ru} — цена ${formatNumber(price)} сум/${unit}`;
}

/** Qisqa tavsif: narx, pachka, izolyatsiya qalinligi, olib ketish */
function productDescription(p: Product, lang: Lang): string {
  const thick = p.specs.find((s) => /izolyatsiya|утеплител/i.test(s.label[lang]))?.value[lang];
  const pack = p.packQty && p.piecePrice;
  if (lang === "uz") {
    return [
      `${p.name.uz} metall mix bilan`,
      pack ? `${formatNumber(p.piecePrice!)} so‘m/dona, pachka (${p.packQty} dona) — ${formatNumber(p.price)} so‘m` : `${formatNumber(p.price)} so‘m/${p.unit.uz}`,
      thick ? `izolyatsiya ${thick}` : "",
      "Toshkentda olib ketish, onlayn buyurtma.",
    ].filter(Boolean).join(". ").replace(/\. ([a-z])/g, (_, c) => `. ${c.toUpperCase()}`).slice(0, 200);
  }
  return [
    `${p.name.ru} с металлическим гвоздём`,
    pack ? `${formatNumber(p.piecePrice!)} сум/шт, пачка (${p.packQty} шт) — ${formatNumber(p.price)} сум` : `${formatNumber(p.price)} сум/${p.unit.ru}`,
    thick ? `утеплитель ${thick}` : "",
    "Самовывоз в Ташкенте, заказ онлайн.",
  ].filter(Boolean).join(". ").replace(/\. ([а-яa-z])/g, (_, c) => `. ${c.toUpperCase()}`).slice(0, 200);
}

/** Google uchun mahsulot ma'lumoti (narx, mavjudlik) va "non bo'lagi" (breadcrumb) */
function productJsonLd(p: Product, lang: Lang, categoryName: string | undefined) {
  const url = `${SITE_URL}/${lang}/product/${p.slug}`;
  const abs = (src: string) => (src.startsWith("http") ? src : `${SITE_URL}${src}`);
  return [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.name[lang],
      description: p.description[lang],
      sku: p.sku,
      image: p.images.map(abs),
      brand: { "@type": "Brand", name: company.name },
      ...(categoryName ? { category: categoryName } : {}),
      offers: {
        "@type": "Offer",
        url,
        priceCurrency: "UZS",
        price: p.price,
        ...(p.packQty
          ? { priceSpecification: { "@type": "UnitPriceSpecification", price: p.price, priceCurrency: "UZS", referenceQuantity: { "@type": "QuantitativeValue", value: p.packQty, unitCode: "C62" } } }
          : {}),
        availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
        seller: { "@type": "Organization", name: company.legalName },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: company.siteName, item: `${SITE_URL}/${lang}` },
        { "@type": "ListItem", position: 2, name: lang === "uz" ? "Katalog" : "Каталог", item: `${SITE_URL}/${lang}/catalog` },
        { "@type": "ListItem", position: 3, name: p.name[lang], item: url },
      ],
    },
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const p = await getProductBySlug(slug);
  if (!p) return {};
  return {
    title: productTitle(p, lang),
    alternates: pageAlternates(lang, `/product/${p.slug}`),
    description: productDescription(p, lang),
    openGraph: { siteName: company.siteName, images: [{ url: `/images/og-${lang}.jpg`, width: 1200, height: 630 }] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const d = getDict(lang);
  const p = await getProductBySlug(slug);
  if (!p) notFound();

  const [all, categories, content] = await Promise.all([getProducts(), getCategories(), getPublicContent()]);
  const category = categories.find((c) => c.id === p.categoryId);
  const related = all.filter((x) => x.categoryId === p.categoryId && x.id !== p.id).slice(0, 3);

  return (
    <div className={`${ui.container} py-8 sm:py-12`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(p, lang, category?.name[lang])).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted">
        <Link href={`/${lang}/catalog`} className="inline-flex items-center gap-1.5 font-semibold text-brand-blue hover:underline">
          <ArrowLeftIcon size={16} /> {d.nav.catalog}
        </Link>
        {category && (
          <>
            <span aria-hidden="true">/</span>
            <Link href={`/${lang}/catalog?cat=${category.id}`} className="hover:text-brand-blue">{category.name[lang]}</Link>
          </>
        )}
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <Gallery images={p.images} alt={p.name[lang]} />

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className={`rounded-full px-3 py-1 font-bold ${p.inStock ? "bg-brand-blue-50 text-brand-blue" : "bg-brand-red-50 text-brand-red-600"}`}>
                {p.inStock ? d.common.inStock : d.common.outOfStock}
              </span>
              {p.sku && <span className="text-muted">{d.common.sku}: {p.sku}</span>}
            </div>
            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl">{p.name[lang]}</h1>
          </div>

          <BuyBox product={p} lang={lang} reviews={content.settings.reviews} />
          <Link href={`/${lang}/calculator`} className="-mt-2 self-start font-bold text-brand-blue hover:text-brand-red-600">
            {d.product.calcLink}
          </Link>

          {p.specs.length > 0 && (
            <section aria-labelledby="specs">
              <h2 id="specs" className="mb-3 text-lg font-extrabold">{d.product.specs}</h2>
              <dl className="divide-y divide-line overflow-hidden rounded-[22px] shadow-[inset_0_0_0_1px_var(--color-line)] bg-white">
                {p.specs.map((s, i) => (
                  <div key={i} className="grid grid-cols-2 gap-4 px-4 py-3 text-[15px] odd:bg-brand-blue-50/50">
                    <dt className="text-muted">{s.label[lang]}</dt>
                    <dd className="font-semibold">{s.value[lang]}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {p.description[lang] && (
            <section aria-labelledby="desc">
              <h2 id="desc" className="mb-3 text-lg font-extrabold">{d.product.description}</h2>
              <div className="whitespace-pre-line leading-relaxed text-muted">{p.description[lang]}</div>
            </section>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-line pt-12" aria-labelledby="related">
          <h2 id="related" className={`${ui.h2} mb-8 text-2xl sm:text-3xl`}>{d.product.related}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <ProductCard key={r.id} product={r} lang={lang} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
