"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/types";
import { company } from "@/lib/config";
import { CloseIcon, PhoneIcon, TelegramIcon } from "../Icons";

/** Suzib turadigan aloqa tugmasi: Telegram (asosiy) + qo'ng'iroq */
export function FloatingContact({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const uz = lang === "uz";
  // Telefonda pastga aylantirilganda tugma chetga yashirinadi (mahsulot tugmalarini to'smasin), yuqoriga aylantirganda qaytadi
  const [away, setAway] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      const dy = y - last;
      if (Math.abs(dy) < 8) return;
      setAway(dy > 0 && y > 120);
      last = y;
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const hide = away && !open;

  // 6 soniyadan keyin bir marta "Savolingiz bormi?" yozuvi chiqadi
  useEffect(() => {
    let seen = false;
    try {
      seen = !!sessionStorage.getItem("ws_hint");
    } catch {}
    if (seen) return;
    const t = setTimeout(() => {
      setHint(true);
      try {
        sessionStorage.setItem("ws_hint", "1");
      } catch {}
    }, 6000);
    const h = setTimeout(() => setHint(false), 14000);
    return () => {
      clearTimeout(t);
      clearTimeout(h);
    };
  }, []);

  return (
    <div className={`ws-fab print:hidden fixed bottom-[92px] right-4 z-50 flex flex-col items-end gap-3 transition-all duration-300 lg:bottom-6 lg:right-6 ${hide ? "max-lg:pointer-events-none max-lg:translate-x-24 max-lg:opacity-0" : ""}`}>
      {open && (
        <div className="flex flex-col items-end gap-2.5 animate-[wspop_.3s_cubic-bezier(.2,.9,.3,1.2)]">
          <a
            href={company.telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-full bg-white py-2 pl-4 pr-2 text-sm font-extrabold text-ink shadow-[0_12px_30px_-10px_rgba(18,17,43,0.45)] transition-transform hover:-translate-x-1"
          >
            {uz ? "Telegram’da yozish" : "Написать в Telegram"}
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2aabee] text-white">
              <TelegramIcon size={22} />
            </span>
          </a>
          <a
            href={company.phoneHref}
            className="flex items-center gap-3 rounded-full bg-white py-2 pl-4 pr-2 text-sm font-extrabold text-ink shadow-[0_12px_30px_-10px_rgba(18,17,43,0.45)] transition-transform hover:-translate-x-1"
          >
            {company.phone}
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#22c55e] text-white">
              <PhoneIcon size={20} />
            </span>
          </a>
        </div>
      )}

      {hint && !open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-2xl rounded-br-md bg-white px-4 py-2.5 text-sm font-bold text-ink shadow-[0_12px_30px_-10px_rgba(18,17,43,0.45)] animate-[wspop_.35s_cubic-bezier(.2,.9,.3,1.2)]"
        >
          {uz ? "👋 Savolingiz bormi? Yozing!" : "👋 Есть вопрос? Напишите!"}
        </button>
      )}

      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setHint(false);
        }}
        aria-expanded={open}
        aria-label={open ? (uz ? "Yopish" : "Закрыть") : uz ? "Biz bilan bog‘lanish" : "Связаться с нами"}
        className={`relative flex h-14 w-14 items-center justify-center rounded-full text-white shadow-[0_14px_30px_-8px_rgba(42,171,238,0.8)] transition-all duration-300 hover:scale-110 ${
          open ? "bg-ink" : "ws-float bg-[#2aabee]"
        }`}
      >
        {!open && (
          <>
            <span className="ws-wave" aria-hidden="true" />
            <span className="ws-wave" aria-hidden="true" />
          </>
        )}
        <span className={`transition-transform duration-300 ${open ? "rotate-90" : ""}`}>
          {open ? <CloseIcon size={24} /> : <TelegramIcon size={26} />}
        </span>
      </button>
    </div>
  );
}
