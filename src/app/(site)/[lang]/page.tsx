import Link from "next/link";
import { notFound } from "next/navigation";
import { getProducts, getPublicContent } from "@/lib/db";
import { isLang } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { formatNumber } from "@/lib/format";
import { gp } from "@/lib/i18n-gp";
import { QuickCalc } from "@/components/site/QuickCalc";
import { VideoReels } from "@/components/site/VideoReels";
import { VIDEOS } from "@/lib/videos";
import { ui } from "@/lib/ui";
import { ProductCard } from "@/components/site/ProductCard";
import { MobileHome } from "@/components/site/MobileHome";
import { GoogleRating, hasRating } from "@/components/site/GoogleRating";
import { LeadForm } from "@/components/site/LeadForm";
import { Calculator } from "@/components/site/Calculator";
import { FaqList } from "@/components/site/FaqList";
import { PartnerStrip, PhotoGrid, Reviews } from "@/components/site/ContentBlocks";
import { ArrowRightIcon, BoxIcon, CardIcon, ChatIcon, PinIcon, ShieldIcon, TagIcon, TelegramIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = getDict(lang);
  const [products, content] = await Promise.all([getProducts(), getPublicContent()]);
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const dowelSizes = products.filter((p) => p.categoryId === "dyubel-zont").map((p) => p.size);
  const lengths = dowelSizes.length > 1 ? dowelSizes.map((s) => s.split(/[×x]/)[1]).filter(Boolean).join(" · ") : null;
  const g = gp(lang);
  const piecePrices = products.map((p) => p.piecePrice).filter((x): x is number => x != null && x > 0);
  // Kartochkalardagidek: avval 1 dona narxi; dona narxi bo'lmasa — pachka narxi
  const minPrice = piecePrices.length ? Math.min(...piecePrices) : products.length ? Math.min(...products.map((p) => p.price)) : 0;
  const priceLabel = piecePrices.length ? g.piecePriceLabel : g.packPrice;
  const whyIcons = [ShieldIcon, TagIcon, BoxIcon, ChatIcon];
  const trustIcons = [BoxIcon, PinIcon, CardIcon, TelegramIcon];

  return (
    <>
      {/* Telefon: soddalashtirilgan bosh sahifa (1-dizayn) */}
      <MobileHome products={products} lang={lang} minPiece={piecePrices.length ? Math.min(...piecePrices) : 0} reviews={content.settings.reviews} testimonials={content.testimonials} />
      {/* Kompyuter: to'liq bosh sahifa */}
      <div className="hidden lg:block">
      {/* HERO (G Pro) */}
      <section className={`${ui.container} pt-5 sm:pt-6`}>
        <div className="grid gap-4 lg:grid-cols-[1.75fr_1fr]">
          <div className="relative isolate overflow-hidden rounded-[28px] bg-[radial-gradient(60%_80%_at_85%_20%,rgba(120,110,255,0.9)_0%,transparent_60%),radial-gradient(50%_70%_at_70%_110%,rgba(242,6,8,0.55)_0%,transparent_60%),linear-gradient(135deg,#1a14ff_0%,#0803eb_45%,#04026e_100%)] px-6 pb-0 pt-7 text-white sm:px-10 sm:pb-12 sm:pt-10 lg:min-h-[440px]">
            <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgba(255,255,255,0.18)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(90deg,transparent_40%,#000_100%)]" aria-hidden="true" />
            <span className="relative z-10 inline-flex h-8 items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 text-[12.5px] font-bold backdrop-blur">
              <b className="rounded-full bg-brand-red px-2 py-0.5 text-[11px]">WS</b> {g.heroPill}
            </span>
            <h1 className="relative z-10 mt-4 max-w-[520px] text-[2.15rem] font-black leading-[1] tracking-[-0.045em] sm:text-5xl lg:text-[3.2rem]">
              {g.heroTitleA} <span className="bg-gradient-to-r from-white to-[#c9c6ff] bg-clip-text text-transparent">{g.heroTitleB}</span>
            </h1>
            <p className="relative z-10 mt-4 max-w-[460px] text-base font-medium leading-relaxed text-white/85">{g.heroText}</p>
            <div className="relative z-10 mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link href={`/${lang}/catalog`} className={`${ui.btnPrimary} h-[52px] px-6`}>
                {g.heroCta} <ArrowRightIcon size={18} />
              </Link>
              <Link href={`/${lang}/calculator`} className={`${ui.btnOutlineWhite} h-[52px] px-6`}>
                {g.heroCta2}
              </Link>
            </div>
            {/* Telefon: narx/o'lcham kartochkalari va dyubel rasmi oddiy oqimda, bir-birini yopmaydi */}
            <div className="relative z-10 mt-6 flex items-end gap-3 sm:hidden">
              <div className="flex flex-1 flex-col gap-2 pb-6">
                {minPrice > 0 && (
                  <div className="rounded-2xl bg-white/95 px-3.5 py-2.5 text-ink shadow-[0_20px_40px_-16px_rgba(4,2,110,0.6)]">
                    <p className="text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-muted">{priceLabel}</p>
                    <p className="text-lg font-black tracking-[-0.02em]">{lang === "uz" ? `${formatNumber(minPrice)} so‘mdan` : `от ${formatNumber(minPrice)} сум`}</p>
                  </div>
                )}
                {lengths && (
                  <div className="rounded-2xl bg-white/95 px-3.5 py-2.5 text-ink shadow-[0_20px_40px_-16px_rgba(4,2,110,0.6)]">
                    <p className="text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-muted">{g.sizes}</p>
                    <p className="text-lg font-black tracking-[-0.02em]">{lengths}</p>
                  </div>
                )}
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/dowel-hero.png" alt="" aria-hidden="true" className="pointer-events-none -mb-2 h-[200px] w-auto shrink-0" />
            </div>
            <div className="pointer-events-none absolute bottom-6 left-1/2 hidden h-60 w-60 -translate-x-1/3 rounded-full bg-[radial-gradient(circle,rgba(120,110,255,0.55),transparent_65%)] blur-md sm:bottom-auto sm:left-auto sm:right-16 sm:top-20 sm:h-72 sm:w-72 sm:translate-x-0" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/dowel-hero.png"
              alt={lang === "uz" ? "Woolstone dyubel-zonti metall mix bilan" : "Дюбель-зонтик Woolstone с металлическим гвоздём"}
              fetchPriority="high"
              className="pointer-events-none absolute -bottom-2 left-1/2 z-[1] hidden h-[250px] w-auto -translate-x-[20%] sm:block sm:bottom-auto sm:left-auto sm:right-8 sm:top-7 sm:h-[370px] sm:translate-x-0"
            />
            {minPrice > 0 && (
              <div className="absolute bottom-10 left-5 z-10 hidden rounded-2xl sm:block bg-white/95 px-4 py-3 text-ink shadow-[0_20px_40px_-16px_rgba(4,2,110,0.6)] sm:bottom-10 sm:left-auto sm:right-[300px]">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-muted">{priceLabel}</p>
                <p className="text-xl font-black tracking-[-0.02em]">{lang === "uz" ? `${formatNumber(minPrice)} so‘mdan` : `от ${formatNumber(minPrice)} сум`}</p>
              </div>
            )}
            {lengths && (
              <div className="absolute bottom-28 right-4 z-10 hidden rounded-2xl sm:block bg-white/95 px-4 py-3 text-ink shadow-[0_20px_40px_-16px_rgba(4,2,110,0.6)] sm:bottom-10 sm:right-8">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-muted">{g.sizes}</p>
                <p className="text-xl font-black tracking-[-0.02em]">{lengths}</p>
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2">
            <Link
              href={`/${lang}/wholesale`}
              className="group relative isolate flex flex-col overflow-hidden rounded-[28px] bg-[linear-gradient(150deg,#ff2a2c_0%,#d90409_55%,#a80306_100%)] p-6 pb-20 text-white sm:p-7 sm:pb-20"
            >
              <span className="pointer-events-none absolute -bottom-16 -right-16 -z-10 h-56 w-56 rounded-full border-[40px] border-white/10" aria-hidden="true" />
              <span className="text-[11.5px] font-extrabold uppercase tracking-[0.12em] text-white/85">{g.wsTag}</span>
              <h2 className="mt-2 text-[1.75rem] font-black leading-[1.05] tracking-[-0.035em]">{g.wsTitle}</h2>
              <p className="mt-2 text-sm font-semibold text-white/85">{g.wsText}</p>
              <span className="absolute bottom-6 left-6 inline-flex h-10 items-center gap-2 rounded-xl bg-white px-3.5 text-sm font-extrabold text-brand-red-600 transition-transform group-hover:translate-x-1 sm:left-7">
                {g.wsCta} <ArrowRightIcon size={16} />
              </span>
            </Link>
            <QuickCalc products={products} lang={lang} />
          </div>
        </div>

        {/* Afzalliklar */}
        <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {g.trust.map((it, i) => {
            const Icon = trustIcons[i];
            return (
              <li key={it.t} className="flex flex-col gap-3 rounded-[18px] bg-white p-4 shadow-[inset_0_0_0_1px_var(--color-line)] sm:flex-row sm:items-center sm:px-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#eef0ff] to-[#e2e4ff] text-brand-blue">
                  <Icon size={22} />
                </span>
                <span>
                  <b className="block text-sm">{it.t}</b>
                  <small className="text-[12.5px] font-semibold text-muted">{it.d}</small>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* MAHSULOTLAR */}
      {featured.length > 0 && (
        <section className="py-12 sm:py-14">
          <div className={ui.container}>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className={ui.h2}>{g.productsTitle}</h2>
                <p className="mt-1 font-semibold text-muted">{g.productsText}</p>
              </div>
              <Link href={`/${lang}/catalog`} className="inline-flex items-center gap-1.5 font-extrabold text-brand-blue hover:text-brand-red-600">
                {d.common.viewAll} <ArrowRightIcon size={18} />
              </Link>
            </div>
            <div className={`grid gap-3 sm:grid-cols-2 sm:gap-4 ${featured.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
              {featured.map((p, i) => (
                <ProductCard key={p.id} product={p} lang={lang} highlight={featured.length === 3 && i === 1} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* WOOLSTONE TV */}
      {VIDEOS.length > 0 && (
        <section className="pb-12 sm:pb-14">
          <div className={ui.container}>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.14em] text-brand-red-600">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-brand-red" /> {lang === "uz" ? "Videolar" : "Видео"}
                </span>
                <h2 className={`${ui.h2} mt-1`}>Woolstone TV</h2>
              </div>
              <Link href={`/${lang}/videos`} className="inline-flex items-center gap-1.5 font-extrabold text-brand-blue hover:text-brand-red-600">
                {d.common.viewAll} <ArrowRightIcon size={18} />
              </Link>
            </div>
            <VideoReels videos={VIDEOS} lang={lang} layout="strip" />
          </div>
        </section>
      )}

      {/* KALKULYATOR */}
      <section id="kalkulyator" className="scroll-mt-40 pb-12 sm:pb-14">
        <div className={ui.container}>
          <div className="mb-8 flex flex-col gap-3">
            <h2 className={ui.h2}>{d.home.calcTitle}</h2>
            <p className="max-w-2xl text-muted">{d.calc.text}</p>
          </div>
          <Calculator products={products} lang={lang} compact />
        </div>
      </section>

      {/* SURATLAR (admin yuklasa) */}
      {content.photos.length > 0 && (
        <section className="pb-12 sm:pb-14">
          <div className={ui.container}>
            <h2 className={`${ui.h2} mb-6`}>{d.home.photosTitle}</h2>
            <PhotoGrid photos={content.photos.slice(0, 5)} lang={lang} />
          </div>
        </section>
      )}

      {/* NEGA BIZ */}
      <section className="pb-12 sm:pb-14">
        <div className={`${ui.container}`}>
          <div className="rounded-[28px] bg-white p-5 shadow-[inset_0_0_0_1px_var(--color-line)] sm:p-10">
          <h2 className={`${ui.h2} mb-6 sm:mb-8`}>{d.home.whyTitle}</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-8 lg:grid-cols-4">
            {d.home.why.map((w, i) => {
              const Icon = whyIcons[i % whyIcons.length];
              return (
                <li key={w.t} className="flex flex-col gap-3">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-[14px] ${i % 2 ? "bg-brand-red-50 text-brand-red-600" : "bg-brand-blue-50 text-brand-blue"}`}>
                    <Icon size={24} />
                  </span>
                  <h3 className="text-[15px] font-bold leading-snug sm:text-lg">{w.t}</h3>
                  <p className="text-[13.5px] leading-snug text-muted sm:text-base">{w.d}</p>
                </li>
              );
            })}
          </ul>
          </div>
        </div>
      </section>

      {/* ULGURJI */}
      <section className="pb-12 sm:pb-14">
        <div className={ui.container}>
          <div className="relative overflow-hidden rounded-[28px] bg-[radial-gradient(60%_90%_at_90%_10%,rgba(120,110,255,0.8)_0%,transparent_60%),linear-gradient(135deg,#1a14ff_0%,#0803eb_45%,#04026e_100%)] px-6 py-12 text-white sm:px-12 sm:py-14">
            <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10" aria-hidden="true" />
            <div className="absolute bottom-0 right-0 h-2 w-1/3 bg-brand-red" aria-hidden="true" />
            <div className="relative flex max-w-2xl flex-col gap-5">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{d.home.wholesaleTitle}</h2>
              <p className="text-lg text-white/85">{d.home.wholesaleText}</p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href={`/${lang}/wholesale`} className={`${ui.btnPrimary} h-14 px-8`}>{d.home.wholesaleCta}</Link>
                <Link href={`/${lang}/contact`} className={`${ui.btnOutlineWhite} h-14 px-8`}>{d.nav.contact}</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MIJOZLAR FIKRI (admin qo'shsa) */}
      {(content.testimonials.length > 0 || hasRating(content.settings.reviews) || !!content.settings.reviews.writeUrl) && (
        <section className="pb-12 sm:pb-14">
          <div className={`${ui.container} grid items-start gap-6 lg:grid-cols-[1fr_340px]`}>
            <div>
              <h2 className={`${ui.h2} mb-8`}>{d.home.reviewsTitle}</h2>
              {content.testimonials.length > 0 ? (
                <Reviews items={content.testimonials.slice(0, 6)} />
              ) : (
                <p className="max-w-xl text-lg text-muted">{g.grAsk}</p>
              )}
            </div>
            <GoogleRating reviews={content.settings.reviews} lang={lang} />
          </div>
        </section>
      )}

      {/* HAMKORLAR (admin qo'shsa) */}
      {content.partners.length > 0 && (
        <section className="pb-12 sm:pb-14">
          <div className={ui.container}>
            <h2 className={`${ui.h2} mb-8`}>{d.home.partnersTitle}</h2>
            <PartnerStrip partners={content.partners} lang={lang} />
          </div>
        </section>
      )}

      {/* QADAMLAR */}
      <section className="pb-12 sm:pb-14">
        <div className={ui.container}>
          <h2 className={`${ui.h2} mb-6`}>{d.home.stepsTitle}</h2>
          <ol className="grid gap-5 md:grid-cols-3">
            {d.home.steps.map((s, i) => (
              <li key={s.t} className="flex gap-4 rounded-[22px] bg-white p-6 shadow-[inset_0_0_0_1px_var(--color-line)]">
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-black text-white ${i === 2 ? "bg-brand-red-600" : "bg-brand-blue"}`}>
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg font-bold">{s.t}</h3>
                  <p className="mt-1 text-muted">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* SAVOL-JAVOB */}
      <section className="pb-12 sm:pb-14">
        <div className={`${ui.container} grid gap-8 lg:grid-cols-[1fr_1.6fr]`}>
          <div className="flex flex-col gap-3">
            <h2 className={ui.h2}>{d.faq.title}</h2>
            <p className="text-muted">{d.faq.text}</p>
            <Link href={`/${lang}/faq`} className="inline-flex items-center gap-1.5 font-bold text-brand-blue hover:text-brand-red-600">
              {d.faq.more} <ArrowRightIcon size={18} />
            </Link>
          </div>
          <FaqList items={d.faq.items} limit={4} />
        </div>
      </section>

      {/* DYUBEL MARKET HAQIDA (qidiruv tizimlari uchun ham asosiy matn) */}
      <section className="pb-12 sm:pb-14">
        <div className={`${ui.container} grid gap-6 lg:grid-cols-[1fr_1.6fr] lg:gap-8`}>
          <div className="flex flex-col gap-3">
            <h2 className={ui.h2}>{g.seoTitle}</h2>
            <Link href={`/${lang}/blog/dyubel-zont-olchamini-tanlash`} className="inline-flex items-center gap-1.5 font-bold text-brand-blue hover:text-brand-red-600">
              {g.seoLink} <ArrowRightIcon size={18} />
            </Link>
          </div>
          <div className="flex flex-col gap-4 text-[17px] leading-[1.7] text-ink/80">
            <p>{g.seoP1}</p>
            <p>{g.seoP2}</p>
            {dowelSizes.length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label={g.sizes}>
                {products
                  .filter((p) => p.categoryId === "dyubel-zont")
                  .map((p) => (
                    <li key={p.id}>
                      <Link
                        href={`/${lang}/product/${p.slug}`}
                        className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-[13.5px] font-bold text-ink shadow-[inset_0_0_0_1px_var(--color-line)] hover:shadow-[inset_0_0_0_1.5px_var(--color-brand-blue)]"
                      >
                        <span className="h-2 w-2 rounded-full bg-brand-blue" aria-hidden="true" />
                        {p.name[lang]}
                      </Link>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* QAYTA QO'NG'IROQ */}
      <section className="pb-14 sm:pb-16">
        <div className={`${ui.container} grid items-center gap-8 rounded-[28px] bg-white p-6 shadow-[inset_0_0_0_1px_var(--color-line)] sm:p-10 lg:grid-cols-2`}>
          <div className="flex flex-col gap-3">
            <h2 className={ui.h2}>{d.home.callbackTitle}</h2>
            <p className="text-lg text-muted">{d.home.callbackText}</p>
          </div>
          <div className="rounded-[22px] bg-[#f3f4f8] p-5 sm:p-7">
            <LeadForm type="callback" lang={lang} />
          </div>
        </div>
      </section>
      </div>
    </>
  );
}
