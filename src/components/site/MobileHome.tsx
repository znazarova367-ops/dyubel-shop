import Link from "next/link";
import type { GoogleReviews, Lang, Product, Testimonial } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { gp } from "@/lib/i18n-gp";
import { company } from "@/lib/config";
import { formatNumber, formatPrice, t } from "@/lib/format";
import { EXTRA_MM, lengthOf } from "@/lib/calc";
import { RowAdd } from "./RowAdd";
import { GoogleRating, hasRating } from "./GoogleRating";
import { ArrowRightIcon, CardIcon, PhoneIcon, PinIcon, TelegramIcon } from "../Icons";

/**
 * Telefondagi bosh sahifa (1-dizayn, "Do'kon"): kirgan zahoti mahsulotlar va narxlar.
 * Kompyuterda ko'rinmaydi — u yerda odatdagi bosh sahifa.
 */
export function MobileHome({
  products,
  lang,
  minPiece,
  reviews,
  testimonials = [],
}: {
  products: Product[];
  lang: Lang;
  minPiece: number;
  reviews?: GoogleReviews;
  testimonials?: Testimonial[];
}) {
  const d = getDict(lang);
  const g = gp(lang);
  const dowels = products.filter((p) => p.categoryId === "dyubel-zont");
  const list = dowels.length ? dowels : products;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6 pb-4 pt-3 lg:hidden">
      {/* Banner */}
      <section className="px-4">
        <div className="relative isolate overflow-hidden rounded-[24px] bg-[radial-gradient(70%_90%_at_95%_10%,rgba(120,110,255,0.9)_0%,transparent_60%),radial-gradient(60%_80%_at_80%_120%,rgba(242,6,8,0.45)_0%,transparent_60%),linear-gradient(130deg,#1a14ff_0%,#0803eb_50%,#04026e_100%)] py-4 pl-4 pr-[96px] text-white min-[380px]:pr-[112px]">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgba(255,255,255,0.16)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(90deg,transparent_30%,#000_100%)]" aria-hidden="true" />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold backdrop-blur">
            <b className="rounded-full bg-brand-red px-1.5 text-[9.5px]">WS</b> {g.mPill}
          </span>
          <h1 className="mt-2.5 text-[19px] font-black leading-[1.05] tracking-[-0.035em] min-[380px]:text-[21px]">
            {g.mTitle}
          </h1>
          <p className="mt-2 text-[12.5px] font-semibold text-white/85">
            {minPiece > 0 && <b className="font-extrabold text-white">{t(g.mFrom, { p: formatNumber(minPiece) })}</b>}
            {minPiece > 0 && " · "}
            {g.mPickup}
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/dowel-hero.png" alt="" aria-hidden="true" className="pointer-events-none absolute -bottom-6 right-0 h-[130px] w-auto drop-shadow min-[380px]:right-1 min-[380px]:h-[150px]-[0_18px_24px_rgba(4,2,110,0.5)]" />
        </div>
      </section>

      {/* Mahsulotlar */}
      <section className="px-4" aria-labelledby="m-products">
        <div className="mb-3 flex items-end justify-between">
          <h2 id="m-products" className="text-[21px] font-black tracking-[-0.035em]">{g.productsTitle}</h2>
          <Link href={`/${lang}/catalog`} className="inline-flex items-center gap-1 text-[13px] font-extrabold text-brand-blue">
            {g.mAll} <ArrowRightIcon size={15} />
          </Link>
        </div>
        <ul className="flex flex-col gap-2.5">
          {list.map((p) => {
            const len = lengthOf(p);
            const maxIns = len > EXTRA_MM ? len - EXTRA_MM : 0;
            const [dia, l] = p.size.split(/[×x]/);
            return (
              <li key={p.id}>
                <article className={`relative flex gap-2.5 rounded-[22px] min-[380px]:gap-3 bg-white p-2.5 shadow-[0_1px_0_var(--color-line),0_20px_40px_-30px_rgba(18,17,43,0.4)] ${p.inStock ? "" : "opacity-60"}`}>
                  <div className="relative h-[118px] w-[84px] shrink-0 overflow-hidden rounded-[16px] min-[380px]:w-[100px] bg-[radial-gradient(70%_70%_at_50%_40%,#fff_0%,#eef0f7_70%)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.images[0] || "/images/placeholder.svg"} alt="" loading="lazy" className="absolute left-1/2 top-1/2 h-[86%] w-auto max-w-none -translate-x-1/2 -translate-y-1/2 object-contain" />
                    {p.size && (
                      <span className="absolute bottom-1.5 left-1.5 rounded-lg bg-ink px-1.5 py-0.5 text-[12px] font-black tracking-tight text-white">
                        {dia && l ? `${dia}×${l}` : p.size} <small className="text-[9px] font-bold opacity-70">mm</small>
                      </span>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5 py-0.5 pr-0.5">
                    <span className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold ${p.inStock ? "text-[#15803d]" : "text-muted"}`}>
                      <span className={`h-[7px] w-[7px] rounded-full ${p.inStock ? "bg-[#22c55e]" : "bg-muted/50"}`} />
                      {p.inStock ? g.inStock : g.onOrder}
                    </span>
                    <h3 className="text-[15px] font-extrabold leading-snug text-ink">
                      {/* butun qator bosiladi */}
                      <Link href={`/${lang}/product/${p.slug}`} className="after:absolute after:inset-0 after:rounded-[22px]">
                        {p.name[lang]}
                      </Link>
                    </h3>
                    {maxIns > 0 && <span className="text-[12px] font-bold text-muted">{t(g.fit, { n: maxIns })}</span>}
                    <div className="mt-auto pt-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="min-w-0 text-[22px] font-black leading-none tracking-[-0.04em] text-ink">
                          {formatNumber(p.piecePrice ?? p.price)}{" "}
                          <small className="text-[11.5px] font-bold tracking-normal text-muted">
                            {p.piecePrice != null ? (
                              <>
                                {g.perPieceUnit}
                                <span className="max-[359px]:hidden"> / {g.pieceLabel.replace(/^1\s*/, "")}</span>
                              </>
                            ) : (
                              g.perPieceUnit
                            )}
                          </small>
                        </p>
                        {p.inStock && <RowAdd product={p} lang={lang} />}
                      </div>
                      {p.piecePrice != null && (
                        <p className="mt-1 whitespace-nowrap text-[11.5px] font-bold text-muted">
                          {t(g.mPack, { p: "" })}
                          <b className="font-extrabold text-ink">{formatPrice(p.price, lang)}</b>
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Mijozlar fikri: Google'dagi baho va admin qo'shgan sharhlar */}
      {((reviews && (hasRating(reviews) || reviews.writeUrl)) || testimonials.length > 0) && (
        <section className="px-4" aria-labelledby="m-reviews">
          <h2 id="m-reviews" className="mb-3 text-[21px] font-black tracking-[-0.035em]">{d.home.reviewsTitle}</h2>
          {reviews && <GoogleRating reviews={reviews} lang={lang} compact />}
          {testimonials.length > 0 && (
            <ul className="-mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {testimonials.slice(0, 8).map((r) => (
                <li key={r.id} className="flex w-[270px] shrink-0 snap-start flex-col gap-3 rounded-[20px] bg-white p-4 shadow-[inset_0_0_0_1px_var(--color-line)]">
                  <p className="line-clamp-5 flex-1 text-[14px] leading-relaxed text-ink">“{r.text}”</p>
                  <p className="border-t border-line pt-2.5">
                    <b className="block text-[13.5px] font-extrabold">{r.name}</b>
                    {r.company && <span className="text-[12px] font-semibold text-muted">{r.company}</span>}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Qaysi o'lcham kerak? */}
      <section className="px-4">
        <Link href={`/${lang}/calculator`} className="flex items-center gap-3 rounded-[20px] bg-white p-3.5 shadow-[inset_0_0_0_1px_var(--color-line)]">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-brand-red-50 text-xl font-black text-brand-red-600">?</span>
          <span className="min-w-0 flex-1">
            <b className="block text-[15px] font-extrabold">{g.chipSize}</b>
            <span className="block text-[12.5px] font-semibold text-muted">{g.mHelpText}</span>
          </span>
          <ArrowRightIcon size={18} className="shrink-0 text-brand-blue" />
        </Link>
      </section>

      {/* Qanday buyurtma beriladi */}
      <section className="px-4" aria-labelledby="m-steps">
        <h2 id="m-steps" className="mb-3 text-[21px] font-black tracking-[-0.035em]">{d.home.stepsTitle}</h2>
        <ol className="grid grid-cols-3 gap-2">
          {g.mSteps.map((s, i) => (
            <li key={s.t} className="rounded-[18px] bg-white p-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
              <span className={`mb-2 flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-black text-white ${i === 2 ? "bg-brand-red-600" : "bg-brand-blue"}`}>{i + 1}</span>
              <b className="block text-[13px] font-extrabold leading-tight">{s.t}</b>
              <span className="mt-0.5 block text-[11px] font-semibold leading-snug text-muted">{s.d}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Ulgurji */}
      <section className="px-4">
        <Link href={`/${lang}/wholesale`} className="relative flex items-center gap-3 overflow-hidden rounded-[20px] bg-[linear-gradient(150deg,#ff2a2c_0%,#d90409_60%,#a80306_100%)] p-4 text-white">
          <span className="pointer-events-none absolute -bottom-10 -right-8 h-28 w-28 rounded-full border-[22px] border-white/10" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.1em] text-white/80">{g.mWsTitle}</span>
            <b className="mt-0.5 block text-[16px] font-black leading-tight">{g.mWsText}</b>
          </span>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-red-600"><ArrowRightIcon size={18} /></span>
        </Link>
      </section>

      {/* Olib ketish, to'lov, xabar */}
      <section className="px-4">
        <ul className="rounded-[22px] bg-white px-3.5 shadow-[0_1px_0_var(--color-line),0_20px_40px_-30px_rgba(18,17,43,0.4)]">
          {[
            { Icon: PinIcon, t: g.trust[1]?.t, d: g.mPickupD },
            { Icon: CardIcon, t: g.mPayT, d: g.payments },
            { Icon: TelegramIcon, t: g.trust[3]?.t, d: g.trust[3]?.d },
          ].map(({ Icon, t: title, d: desc }, i) => (
            <li key={i} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-brand-blue-50 text-brand-blue"><Icon size={18} /></span>
              <span className="min-w-0">
                <b className="block text-[14px] font-extrabold">{title}</b>
                <span className="block text-[12px] font-semibold text-muted">{desc}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Aloqa */}
      <section className="px-4">
        <div className="rounded-[22px] bg-white p-4 shadow-[0_1px_0_var(--color-line),0_20px_40px_-30px_rgba(18,17,43,0.4)]">
          <h2 className="text-lg font-black tracking-[-0.03em]">{d.home.callbackTitle}</h2>
          <p className="mb-3 mt-1 text-[13px] font-semibold text-muted">{g.mAskText}</p>
          <div className="grid grid-cols-2 gap-2">
            <a href={company.phoneHref} className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-brand-red-600 text-[15px] font-extrabold text-white shadow-[0_12px_24px_-12px_rgba(242,6,8,0.7)]">
              <PhoneIcon size={18} /> {g.mCall}
            </a>
            <a href={company.telegramHref} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#2aabee] text-[15px] font-extrabold text-white shadow-[0_12px_24px_-12px_rgba(42,171,238,0.8)]">
              <TelegramIcon size={18} /> Telegram
            </a>
          </div>
        </div>
      </section>

      {/* Qidiruv tizimlari uchun qisqa matn */}
      <section className="px-4" aria-labelledby="m-about">
        <h2 id="m-about" className="text-[15px] font-extrabold">{g.mAbout}</h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{g.seoP1}</p>
        <Link href={`/${lang}/blog/dyubel-zont-olchamini-tanlash`} className="mt-2 inline-flex items-center gap-1 text-[13px] font-extrabold text-brand-blue">
          {g.seoLink} <ArrowRightIcon size={15} />
        </Link>
      </section>
    </div>
  );
}
