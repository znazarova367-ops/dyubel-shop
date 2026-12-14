import Link from "next/link";
import type { Lang, Product } from "@/lib/types";
import { gp } from "@/lib/i18n-gp";
import { formatNumber, formatPrice, t } from "@/lib/format";
import { EXTRA_MM, lengthOf } from "@/lib/calc";
import { CardBuy } from "./CardBuy";
import { BoxIcon } from "../Icons";

export function ProductCard({ product: p, lang, highlight = false }: { product: Product; lang: Lang; highlight?: boolean }) {
  const g = gp(lang);
  const href = `/${lang}/product/${p.slug}`;
  const img = p.images[0] || "/images/placeholder.svg";
  const len = lengthOf(p);
  const maxIns = len > EXTRA_MM ? len - EXTRA_MM : 0;
  const [dia, l] = p.size.split(/[×x]/);
  return (
    <article
      className={`group flex flex-row gap-2.5 rounded-[22px] bg-white p-2.5 min-[360px]:gap-3 transition-all duration-200 hover:-translate-y-1.5 sm:flex-col sm:gap-0 sm:rounded-[26px] sm:p-3.5 ${
        highlight
          ? "shadow-[0_0_0_2px_var(--color-brand-blue),0_30px_60px_-30px_rgba(8,3,235,0.45)]"
          : "shadow-[0_1px_0_var(--color-line),0_24px_48px_-32px_rgba(18,17,43,0.35)] hover:shadow-[0_0_0_2px_var(--color-brand-blue),0_30px_60px_-30px_rgba(8,3,235,0.4)]"
      }`}
    >
      <Link
        href={href}
        className="relative block w-[88px] shrink-0 min-[360px]:w-[112px] self-stretch overflow-hidden rounded-[16px] sm:aspect-[4/3.3] sm:w-auto sm:self-auto sm:rounded-[20px] bg-[radial-gradient(70%_70%_at_50%_40%,#fff_0%,#eef0f7_70%)]"
        tabIndex={-1}
        aria-hidden="true"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={img}
          alt=""
          loading="lazy"
          className="absolute left-1/2 top-1/2 h-[84%] w-auto max-w-none -translate-x-1/2 -translate-y-1/2 object-contain transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span className={`absolute left-3.5 top-3.5 hidden items-center gap-1.5 rounded-full sm:inline-flex bg-white px-2.5 py-1 text-[11.5px] font-extrabold ${p.inStock ? "ws-glow-green text-[#15803d]" : "text-muted"}`}>
          <span className={`h-[7px] w-[7px] rounded-full ${p.inStock ? "ws-live bg-[#22c55e] text-[#22c55e]" : "bg-muted/50"}`} />
          {p.inStock ? g.inStock : g.onOrder}
        </span>
        {p.size && (
          <span className={`absolute bottom-2 left-2 rounded-lg px-2 py-0.5 text-sm font-black sm:bottom-3.5 sm:left-3.5 sm:rounded-xl sm:px-2.5 sm:py-1 sm:text-lg tracking-tight text-white ${highlight ? "bg-brand-blue" : "bg-ink"}`}>
            {dia && l ? `${dia}×${l}` : p.size} <small className="text-[11px] font-bold opacity-70">mm</small>
          </span>
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2 py-1 pr-1 sm:gap-2.5 sm:px-1.5 sm:pb-1 sm:pt-3.5">
        <span className={`inline-flex items-center gap-1.5 text-[11.5px] font-extrabold sm:hidden ${p.inStock ? "text-[#15803d]" : "text-muted"}`}>
          <span className={`h-[7px] w-[7px] rounded-full ${p.inStock ? "bg-[#22c55e]" : "bg-muted/50"}`} />
          {p.inStock ? g.inStock : g.onOrder}
        </span>
        <h3 className="-mt-1 text-[15px] font-extrabold leading-snug text-ink sm:mt-0 sm:text-base">
          <Link href={href} className="hover:text-brand-blue">{p.name[lang]}</Link>
        </h3>
        {maxIns > 0 && (
          <div className="flex items-center gap-2.5 text-[12.5px] font-bold text-muted">
            {t(g.fit, { n: maxIns })}
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#f3f4f8]">
              <span className="block h-full rounded-full bg-gradient-to-r from-[#2f28ff] to-brand-blue" style={{ width: `${Math.min(100, Math.round((maxIns / 130) * 100))}%` }} />
            </span>
          </div>
        )}
        {p.piecePrice != null && p.packQty ? (
          /* Avval 1 dona narxi (katta), ostida pachka narxi — sotuv baribir pachkada */
          <div className="mt-auto flex flex-col gap-2.5 pt-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[26px] font-black leading-none tracking-[-0.04em] text-ink sm:text-[30px]">
                {formatNumber(p.piecePrice)} <small className="text-[13px] font-bold tracking-normal text-muted">{g.perPieceUnit}</small>
              </p>
              <span className="shrink-0 rounded-full bg-brand-blue px-2.5 py-1 text-[11.5px] font-extrabold leading-none text-white shadow-[0_6px_14px_-6px_rgba(8,3,235,0.7)]">
                {g.pieceLabel}
              </span>
            </div>
            <div className="flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#eef0ff] to-[#f7f8ff] px-2.5 py-2 shadow-[inset_0_0_0_1px_rgba(8,3,235,0.08)] sm:gap-3 sm:px-3 sm:py-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand-blue shadow-[0_4px_10px_-4px_rgba(8,3,235,0.35)]" aria-hidden="true">
                <BoxIcon size={18} />
              </span>
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="text-[11.5px] font-bold text-muted sm:text-[12px]">{t(g.packLine, { n: p.packQty })}</span>
                <span className="whitespace-nowrap text-[15px] font-extrabold tabular-nums text-ink sm:text-[16px]">{formatPrice(p.price, lang)}</span>
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-1">
            <p className="text-[22px] font-black leading-none tracking-[-0.03em] text-ink sm:text-[26px]">
              {formatNumber(p.price)} <small className="text-[13px] font-bold tracking-normal text-muted">{lang === "uz" ? "so‘m" : "сум"}</small>
            </p>
          </div>
        )}
        <div className="mt-1">
          {p.inStock ? (
            <CardBuy product={p} lang={lang} />
          ) : (
            <p className="flex h-12 items-center justify-center rounded-2xl bg-[#f3f4f8] px-3 text-center text-sm font-extrabold text-muted">
              {g.soldOut}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
