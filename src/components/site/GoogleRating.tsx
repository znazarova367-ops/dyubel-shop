import type { GoogleReviews, Lang } from "@/lib/types";
import { gp } from "@/lib/i18n-gp";
import { ArrowRightIcon } from "../Icons";

/** "3 ta sharh" / "3 отзыва" */
export function reviewCount(n: number, lang: Lang): string {
  if (lang === "uz") return `${n} ta sharh`;
  const m10 = n % 10, m100 = n % 100;
  const w = m10 === 1 && m100 !== 11 ? "отзыв" : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? "отзыва" : "отзывов";
  return `${n} ${w}`;
}

export function hasRating(r: GoogleReviews | undefined): r is GoogleReviews {
  return !!r && r.count > 0 && r.rating >= 1;
}

export function Stars({ rating, size = 18 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - (i - 1)));
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 24 24">
            <defs>
              <linearGradient id={`st${i}-${Math.round(fill * 100)}`}>
                <stop offset={`${fill * 100}%`} stopColor="#fbbc04" />
                <stop offset={`${fill * 100}%`} stopColor="#dfe1ea" />
              </linearGradient>
            </defs>
            <path fill={`url(#st${i}-${Math.round(fill * 100)})`} d="M12 2.6l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.3 6.1 20.5l1.3-6.5L2.5 9.4l6.6-.8z" />
          </svg>
        );
      })}
    </span>
  );
}

/**
 * Google'dagi baho kartasi: "5.0 ★★★★★ · Google’da 3 ta sharh" + "O'qish" / "Sharh qoldirish".
 * Baho bo'lmasa ham, sharh qoldirish havolasi bo'lsa — faqat taklif ko'rinadi.
 */
export function GoogleRating({ reviews: r, lang, compact = false }: { reviews: GoogleReviews; lang: Lang; compact?: boolean }) {
  const g = gp(lang);
  const rated = hasRating(r);
  if (!rated && !r.writeUrl) return null;
  return (
    <div className={`flex flex-col gap-3 rounded-[22px] bg-white shadow-[0_1px_0_var(--color-line),0_20px_40px_-30px_rgba(18,17,43,0.4)] ${compact ? "p-4" : "p-5 sm:p-6"}`}>
      {rated ? (
        <div className="flex items-center gap-3">
          <span className="text-[38px] font-black leading-none tracking-[-0.04em] text-ink tabular-nums">{r.rating.toFixed(1)}</span>
          <span className="flex flex-col gap-1">
            <Stars rating={r.rating} />
            <span className="text-[13px] font-bold text-muted">
              {g.grIn} · {reviewCount(r.count, lang)}
            </span>
          </span>
        </div>
      ) : (
        <p className="text-[15px] font-extrabold text-ink">{g.grTitle}</p>
      )}
      {r.writeUrl && <p className="text-[13px] font-semibold leading-snug text-muted">{g.grAsk}</p>}
      <div className={`grid gap-2 ${r.mapsUrl && rated && r.writeUrl ? "grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-1" : "grid-cols-1"}`}>
        {r.mapsUrl && rated && (
          <a href={r.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl bg-white px-3 text-[14px] font-extrabold text-brand-blue shadow-[inset_0_0_0_2px_var(--color-brand-blue)]">
            {g.grRead}
          </a>
        )}
        {r.writeUrl && (
          <a href={r.writeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl bg-brand-blue px-3 text-[14px] font-extrabold text-white shadow-[0_10px_20px_-10px_rgba(8,3,235,0.8)]">
            {g.grWrite} <ArrowRightIcon size={16} />
          </a>
        )}
      </div>
    </div>
  );
}
