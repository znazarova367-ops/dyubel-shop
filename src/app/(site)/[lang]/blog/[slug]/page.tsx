import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProducts } from "@/lib/db";
import { isLang, type Lang, type Product } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { gp } from "@/lib/i18n-gp";
import { company, SITE_URL } from "@/lib/config";
import { formatNumber, t } from "@/lib/format";
import { ARTICLES, getArticle, type ArticleBlock } from "@/lib/articles";
import { BUILDING_RATES, EXTRA_MM, THICKNESSES, lengthOf, recommend, type Building } from "@/lib/calc";
import { ui } from "@/lib/ui";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, PhoneIcon, TelegramIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const a = getArticle(slug);
  if (!isLang(lang) || !a) return {};
  const x = a.text[lang];
  return {
    title: x.metaTitle,
    description: x.metaDescription,
    alternates: pageAlternates(lang, `/blog/${a.slug}`),
    openGraph: {
      type: "article",
      siteName: company.siteName,
      title: x.metaTitle,
      description: x.metaDescription,
      images: [{ url: `/images/og-${lang}.jpg`, width: 1200, height: 630 }],
    },
  };
}

const sum = (n: number, lang: Lang) => (lang === "uz" ? `${formatNumber(n)} so‘m` : `${formatNumber(n)} сум`);
const dateOf = (iso: string) => iso.split("-").reverse().join(".");
const anchor = (i: number) => `b${i + 1}`;

/** O'lchamlar jadvali: bazadagi dyubel-zontlardan, kalkulyator bilan bir xil qoida bo'yicha */
function SizesBlock({ dowels, lang }: { dowels: Product[]; lang: Lang }) {
  const g = gp(lang);
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {dowels.map((p) => {
        const maxIns = lengthOf(p) - EXTRA_MM;
        const plates = THICKNESSES.filter((th) => recommend(dowels, th)?.id === p.id);
        return (
          <li key={p.id}>
            <Link
              href={`/${lang}/product/${p.slug}`}
              className="group flex h-full flex-col gap-3 rounded-[22px] bg-white p-5 shadow-[inset_0_0_0_1px_var(--color-line)] transition-shadow hover:shadow-[inset_0_0_0_2px_var(--color-brand-blue)]"
            >
              <span className="text-[1.75rem] font-black leading-none tracking-[-0.04em]">{p.size}</span>
              <span className="text-sm">
                <span className="block font-semibold text-muted">{g.blogInsulation}</span>
                <b className="text-lg font-extrabold text-brand-blue">{t(g.blogUpTo, { n: maxIns })}</b>
              </span>
              {plates.length > 0 && <span className="text-sm font-semibold text-muted">{t(g.blogExample, { list: plates.join(", ") })}</span>}
              <span className="mt-auto flex flex-col gap-1 border-t border-line pt-3 text-sm">
                {p.piecePrice != null && (
                  <span className="flex justify-between gap-2">
                    <span className="text-muted">{g.blogPiece}</span>
                    <b className="whitespace-nowrap tabular-nums">{sum(p.piecePrice, lang)}</b>
                  </span>
                )}
                <span className="flex justify-between gap-2">
                  <span className="text-muted">{g.blogPack}</span>
                  <b className="whitespace-nowrap tabular-nums">{sum(p.price, lang)}</b>
                </span>
                {!p.inStock && <span className="font-bold text-brand-red-600">{g.soldOut}</span>}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function RateBlock({ lang }: { lang: Lang }) {
  const c = getDict(lang).calc;
  const g = gp(lang);
  const rows: { b: Building; label: string }[] = [
    { b: "low", label: c.low },
    { b: "mid", label: c.mid },
    { b: "high", label: c.high },
  ];
  return (
    <div className="overflow-hidden rounded-[22px] bg-white shadow-[inset_0_0_0_1px_var(--color-line)]">
      <table className="w-full text-left text-[15px]">
        <thead className="bg-[#f3f4f8] text-xs font-extrabold uppercase tracking-[0.06em] text-muted">
          <tr>
            <th scope="col" className="px-5 py-3">{g.blogBuilding}</th>
            <th scope="col" className="px-5 py-3 text-right">{g.blogRate}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.b} className="border-t border-line">
              <td className="px-5 py-3 font-semibold">{r.label}</td>
              <td className="whitespace-nowrap px-5 py-3 text-right font-extrabold tabular-nums">
                {lang === "uz" ? `${BUILDING_RATES[r.b]} dona / m²` : `${BUILDING_RATES[r.b]} шт / м²`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function LinksBlock({ lang }: { lang: Lang }) {
  const g = gp(lang);
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row">
      <Link href={`/${lang}/calculator`} className={ui.btnPrimary}>
        {g.blogCalc} <ArrowRightIcon size={18} />
      </Link>
      <Link href={`/${lang}/catalog`} className={ui.btnOutline}>{g.blogCatalog}</Link>
    </div>
  );
}

function Block({ b, lang, dowels }: { b: ArticleBlock; lang: Lang; dowels: Product[] }) {
  switch (b.type) {
    case "p":
      return <p className="text-[17px] leading-[1.7] text-ink/85">{b.text}</p>;
    case "list":
      return (
        <ul className="flex flex-col gap-2.5">
          {b.items.map((it) => (
            <li key={it} className="flex gap-3 text-[17px] leading-[1.6] text-ink/85">
              <CheckIcon size={20} className="mt-1 shrink-0 text-brand-blue" />
              <span>{it}</span>
            </li>
          ))}
        </ul>
      );
    case "sizes":
      return <SizesBlock dowels={dowels} lang={lang} />;
    case "rate":
      return <RateBlock lang={lang} />;
    case "links":
      return <LinksBlock lang={lang} />;
  }
}

export default async function ArticlePage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const a = getArticle(slug);
  if (!a) notFound();
  const x = a.text[lang];
  const g = gp(lang);
  const dowels = (await getProducts())
    .filter((p) => p.categoryId === "dyubel-zont" && p.packQty && lengthOf(p) > EXTRA_MM)
    .sort((p, q) => lengthOf(p) - lengthOf(q));
  const url = `${SITE_URL}/${lang}/blog/${a.slug}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: x.h1,
      description: x.metaDescription,
      inLanguage: lang,
      datePublished: a.published,
      dateModified: a.updated,
      mainEntityOfPage: url,
      image: `${SITE_URL}/images/og-${lang}.jpg`,
      author: { "@type": "Organization", name: company.siteName, url: `${SITE_URL}/` },
      publisher: { "@type": "Organization", name: company.siteName, logo: { "@type": "ImageObject", url: `${SITE_URL}/images/logo.png` } },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: g.home, item: `${SITE_URL}/${lang}` },
        { "@type": "ListItem", position: 2, name: g.blogTitle, item: `${SITE_URL}/${lang}/blog` },
        { "@type": "ListItem", position: 3, name: x.h1, item: url },
      ],
    },
  ];
  const others = ARTICLES.filter((o) => o.slug !== a.slug);

  return (
    <div className={`${ui.container} py-8 sm:py-12`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted">
        <Link href={`/${lang}/blog`} className="inline-flex items-center gap-1.5 font-semibold text-brand-blue hover:underline">
          <ArrowLeftIcon size={16} /> {g.blogTitle}
        </Link>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
        <article className="min-w-0 max-w-3xl">
          <header className="flex flex-col gap-4">
            <span className={ui.eyebrow}>{company.siteName}</span>
            <h1 className="text-[2rem] font-black leading-[1.05] tracking-[-0.04em] text-balance sm:text-5xl">{x.h1}</h1>
            <p className="text-lg font-medium leading-relaxed text-ink/80">{x.lead}</p>
            <p className="text-sm font-semibold text-muted">{t(g.blogUpdated, { d: dateOf(a.updated) })}</p>
          </header>

          {x.sections.map((s, i) => (
            <section key={s.h2} id={anchor(i)} aria-labelledby={`${anchor(i)}-h`} className="mt-10 flex scroll-mt-40 flex-col gap-4">
              <h2 id={`${anchor(i)}-h`} className="text-2xl font-black tracking-[-0.03em] sm:text-[1.75rem]">{s.h2}</h2>
              {s.blocks.map((b, j) => (
                <Block key={j} b={b} lang={lang} dowels={dowels} />
              ))}
            </section>
          ))}

          <p className="mt-10">
            <Link href={`/${lang}/guide`} className="inline-flex items-center gap-2 font-extrabold text-brand-blue hover:underline">
              {g.blogGuide} <ArrowRightIcon size={18} />
            </Link>
          </p>
          {others.length > 0 && (
            <ul className="mt-4 flex flex-col gap-2">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/${lang}/blog/${o.slug}`} className="font-bold hover:text-brand-blue">{o.text[lang].h1}</Link>
                </li>
              ))}
            </ul>
          )}
        </article>

        <aside className="flex flex-col gap-4 self-start lg:sticky lg:top-44">
          <nav aria-label={g.blogToc} className="hidden rounded-[22px] bg-white p-5 shadow-[inset_0_0_0_1px_var(--color-line)] lg:block">
            <h2 className="mb-3 text-xs font-extrabold uppercase tracking-[0.12em] text-muted">{g.blogToc}</h2>
            <ol className="flex flex-col gap-2 text-[15px] font-semibold">
              {x.sections.map((s, i) => (
                <li key={s.h2}>
                  <a href={`#${anchor(i)}`} className="hover:text-brand-blue">{s.h2}</a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="rounded-[22px] bg-brand-blue-50 p-5">
            <h2 className="text-lg font-extrabold">{g.blogAskTitle}</h2>
            <p className="mt-1 text-[15px] text-ink/80">{g.blogAskText}</p>
            <div className="mt-4 grid gap-2">
              <a href={company.phoneHref} className={`${ui.btnPrimary} px-3`}>
                <PhoneIcon size={18} /> {company.phone}
              </a>
              <a href={company.telegramHref} target="_blank" rel="noopener noreferrer" className={`${ui.btnBlue} px-3`}>
                <TelegramIcon size={18} /> Telegram
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
