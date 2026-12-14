"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/types";
import type { Video } from "@/lib/videos";
import { CloseIcon } from "../Icons";

function PlayIcon({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}

/** Bitta vertikal video kartochka: ko'ringanda chiroyli chiqadi va ovozsiz o'zi aylanadi */
function ReelCard({ v, lang, index, onOpen }: { v: Video; lang: Lang; index: number; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          if (!reduce) vid.current?.play().catch(() => {});
        } else {
          vid.current?.pause();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <button
      ref={ref}
      type="button"
      onClick={onOpen}
      aria-label={v.title[lang]}
      style={{ transitionDelay: shown ? `${(index % 4) * 110}ms` : "0ms" }}
      className={`group relative aspect-[9/16] w-full shrink-0 snap-start overflow-hidden rounded-[26px] bg-ink text-left shadow-[0_24px_48px_-24px_rgba(18,17,43,0.55)] transition-all duration-700 ease-out ${
        shown ? "translate-y-0 scale-100 opacity-100" : "translate-y-10 scale-[0.96] opacity-0"
      } hover:-translate-y-1.5 hover:shadow-[0_0_0_3px_var(--color-brand-blue),0_30px_60px_-24px_rgba(8,3,235,0.55)]`}
    >
      <video
        ref={vid}
        src={v.src}
        poster={v.poster}
        muted
        loop
        playsInline
        preload="none"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
      />
      <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,2,60,0.15)_0%,transparent_30%,transparent_55%,rgba(4,2,40,0.85)_100%)]" />
      <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-brand-blue backdrop-blur">
        {v.tag[lang]}
      </span>
      <span className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-brand-red-600 text-white shadow-[0_8px_20px_-6px_rgba(242,6,8,0.8)] transition-transform group-hover:scale-110">
        <PlayIcon size={18} />
      </span>
      <span className="absolute inset-x-3 bottom-3 text-[15px] font-extrabold leading-snug text-white sm:text-base">{v.title[lang]}</span>
    </button>
  );
}

/** Woolstone TV: kartochkalar + to'liq ekranda ovozli ko'rish */
export function VideoReels({ videos, lang, layout = "grid" }: { videos: Video[]; lang: Lang; layout?: "grid" | "strip" }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + videos.length) % videos.length)), [videos.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close, step]);

  const cur = open === null ? null : videos[open];

  return (
    <>
      <div
        className={
          layout === "strip"
            ? "-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-6 [&::-webkit-scrollbar]:hidden [&>*]:w-[62%] sm:[&>*]:w-full"
            : "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4"
        }
      >
        {videos.map((v, i) => (
          <ReelCard key={v.id} v={v} lang={lang} index={i} onOpen={() => setOpen(i)} />
        ))}
      </div>

      {cur && (
        <div role="dialog" aria-modal="true" aria-label={cur.title[lang]} className="fixed inset-0 z-[60] flex items-center justify-center bg-[rgba(6,5,25,0.92)] p-3 backdrop-blur-md animate-[wsfade_.25s_ease-out]" onClick={close}>
          <div className="relative flex h-full max-h-[92vh] w-full max-w-[min(92vw,calc(92vh*9/16))] flex-col" onClick={(e) => e.stopPropagation()}>
            <video key={cur.id} src={cur.src} poster={cur.poster} controls autoPlay playsInline className="h-full w-full rounded-[22px] bg-black object-contain animate-[wspop_.35s_cubic-bezier(.2,.9,.3,1.2)]" />
            <p className="mt-3 text-center text-base font-extrabold text-white">{cur.title[lang]}</p>
          </div>
          <button type="button" onClick={close} aria-label="Yopish" className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25">
            <CloseIcon size={24} />
          </button>
          {videos.length > 1 && (
            <>
              <button type="button" aria-label="Oldingi" onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-3 top-1/2 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-2xl font-black text-white hover:bg-white/25 sm:flex">‹</button>
              <button type="button" aria-label="Keyingi" onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-3 top-1/2 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-2xl font-black text-white hover:bg-white/25 sm:flex">›</button>
            </>
          )}
        </div>
      )}
    </>
  );
}
