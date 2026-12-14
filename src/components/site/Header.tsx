"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { gp } from "@/lib/i18n-gp";
import { company } from "@/lib/config";
import { formatNumber } from "@/lib/format";
import { ui } from "@/lib/ui";
import { useCart } from "./CartProvider";
import { BoxIcon, CartIcon, CloseIcon, MenuIcon, PhoneIcon, SearchIcon, TelegramIcon } from "../Icons";

/** Toshkent vaqti bo'yicha ish vaqti: Du–Ju 09:00–17:00 */
function isOpenNow(): boolean {
  const now = new Date(Date.now() + 5 * 3600_000);
  const day = now.getUTCDay();
  const h = now.getUTCHours() + now.getUTCMinutes() / 60;
  return day >= 1 && day <= 5 && h >= 9 && h < 17;
}

export function Header({ lang }: { lang: Lang }) {
  const d = getDict(lang);
  const g = gp(lang);
  const pathname = usePathname() || `/${lang}`;
  const { count, total, ready } = useCart();
  const [bump, setBump] = useState(false);
  const prevCount = useRef(count);
  useEffect(() => {
    if (ready && count > prevCount.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 650);
      prevCount.current = count;
      return () => clearTimeout(t);
    }
    prevCount.current = count;
  }, [count, ready]);
  const [open, setOpen] = useState(false);
  const [openNow, setOpenNow] = useState<boolean | null>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    setOpenNow(isOpenNow());
    const t = setInterval(() => setOpenNow(isOpenNow()), 60_000);
    return () => clearInterval(t);
  }, []);

  const otherLang: Lang = lang === "uz" ? "ru" : "uz";
  const switchHref = pathname.replace(/^\/(uz|ru)(?=\/|$)/, `/${otherLang}`);

  const chips = [
    { href: `/${lang}/catalog`, label: g.chipAll },
    { href: `/${lang}/catalog?q=8×135`, label: "8×135 mm", dot: true },
    { href: `/${lang}/catalog?q=8×155`, label: "8×155 mm", dot: true },
    { href: `/${lang}/catalog?q=8×185`, label: "8×185 mm", dot: true },
    { href: `/${lang}/videos`, label: "🎬 Woolstone TV" },
    { href: `/${lang}/wholesale`, label: g.chipWholesale },
    { href: `/${lang}/calculator`, label: g.chipCalc },
    { href: `/${lang}/blog/dyubel-zont-olchamini-tanlash`, label: g.chipSize },
    { href: `/${lang}/guide`, label: g.chipGuide },
    { href: `/${lang}/wholesale#ariza`, label: g.chipDealer },
    { href: `/${lang}/faq`, label: g.chipFaq },
  ];
  const menu = [
    { href: `/${lang}/catalog`, label: d.nav.catalog },
    { href: `/${lang}/orders`, label: g.myOrders },
    { href: `/${lang}/videos`, label: "Woolstone TV" },
    { href: `/${lang}/calculator`, label: d.nav.calculator },
    { href: `/${lang}/wholesale`, label: d.nav.wholesale },
    { href: `/${lang}/guide`, label: d.nav.guide },
    { href: `/${lang}/blog`, label: g.blogNav },
    { href: `/${lang}/faq`, label: d.nav.faq },
    { href: `/${lang}/about`, label: d.nav.about },
    { href: `/${lang}/contact`, label: d.nav.contact },
  ];
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const chipActive = (href: string) => href === `/${lang}/catalog` ? pathname === href : false;

  return (
    <>
      {/* Yuqori qator */}
      <div className="print:hidden hidden bg-ink text-[12.5px] font-semibold text-white/75 lg:block">
        <div className={`${ui.container} flex h-9 items-center gap-6`}>
          <span className="flex items-center gap-2">
            {openNow !== null && (
              <span className={`h-2 w-2 rounded-full ${openNow ? "ws-live bg-[#22c55e] text-[#22c55e]" : "bg-white/40"}`} aria-hidden="true" />
            )}
            {openNow === null ? company.hours[lang] : `${openNow ? g.openNow : g.closedNow} · ${company.hours[lang]}`}
          </span>
          <span className="hidden md:inline">{g.pickup}</span>
          <span className="hidden lg:inline">{g.payments}</span>
          <a href={company.phoneHref} className="ml-auto font-bold text-white hover:text-white">{company.phone}</a>
        </div>
      </div>

      <header className="print:hidden sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur-xl backdrop-saturate-150">
        <div className={`${ui.container} flex flex-nowrap items-center gap-2 py-3 min-[400px]:gap-3 lg:gap-4 lg:py-4`}>
          <Link href={`/${lang}`} className="flex shrink-0 flex-col gap-1" aria-label={`${company.siteName} — ${g.home}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo.png" alt="Woolstone" width={459} height={107} className="h-6 w-auto lg:h-7" />
            <span className="text-[10px] font-extrabold uppercase leading-none tracking-[0.2em] text-brand-blue lg:text-[11px]">{company.siteName}</span>
          </Link>

          <Link
            href={`/${lang}/catalog`}
            className="hidden h-12 shrink-0 items-center gap-2.5 rounded-2xl bg-gradient-to-br from-[#2f28ff] to-brand-blue pl-3.5 pr-5 text-[15px] font-extrabold text-white shadow-[0_8px_20px_-8px_rgba(8,3,235,0.6)] transition-transform hover:-translate-y-0.5 lg:inline-flex"
          >
            <MenuIcon size={20} /> {g.catalogBtn}
          </Link>

          <form action={`/${lang}/catalog`} method="get" role="search" className="hidden lg:block lg:flex-1">
            <label className="relative block">
              <span className="sr-only">{d.nav.search}</span>
              <SearchIcon size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                name="q"
                type="search"
                placeholder={g.searchPh}
                className="h-12 w-full rounded-2xl border-0 bg-[#f3f4f8] pl-12 pr-4 text-[15px] text-ink shadow-[inset_0_0_0_1px_var(--color-line)] placeholder:text-muted/70 focus:bg-white focus:outline-none focus:shadow-[inset_0_0_0_2px_var(--color-brand-blue)]"
              />
            </label>
          </form>

          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <Link
              href={switchHref}
              hrefLang={otherLang}
              className="inline-flex h-12 min-w-12 items-center justify-center rounded-2xl px-2 text-sm font-extrabold text-ink hover:bg-[#f3f4f8]"
              aria-label={getDict(otherLang).langName}
            >
              {getDict(otherLang).langShort}
            </Link>
            <Link href={`/${lang}/orders`} className="hidden h-12 items-center gap-2 rounded-2xl px-3 text-sm font-extrabold text-ink hover:bg-[#f3f4f8] md:inline-flex" aria-label={g.myOrders}>
              <BoxIcon size={21} /> <span className="hidden xl:inline">{g.myOrders}</span>
            </Link>
            <a href={company.phoneHref} className="hidden h-12 w-12 items-center justify-center rounded-2xl text-ink hover:bg-[#f3f4f8] sm:inline-flex" aria-label={d.common.callUs}>
              <PhoneIcon size={21} />
            </a>
            <Link
              href={`/${lang}/cart`}
              data-cart-target
              className={`relative inline-flex h-12 items-center gap-2.5 rounded-2xl bg-ink pl-3.5 pr-4 text-white transition-transform hover:-translate-y-0.5 ${bump ? "ws-bump" : ""}`}
              aria-label={`${d.nav.cart}${ready && count ? ` (${count})` : ""}`}
            >
              <CartIcon size={21} />
              {ready && count > 0 && (
                <span className="absolute -top-1.5 left-6 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-brand-red px-1 text-[11px] font-extrabold text-white">
                  {count}
                </span>
              )}
              <span className="hidden flex-col leading-none min-[400px]:flex">
                <span className="text-[11px] font-semibold text-white/70">{g.cart}</span>
                <span className="mt-0.5 text-sm font-extrabold tabular-nums">{ready && total > 0 ? formatNumber(total) : "0"}</span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="inline-flex h-12 w-12 items-center justify-center rounded-2xl text-ink hover:bg-[#f3f4f8] lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? d.nav.close : d.nav.menu}
            >
              {open ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
            </button>
          </div>
        </div>

        {/* Tezkor filtrlar */}
        <nav aria-label="Tezkor havolalar" className={`${ui.container} -mt-1 hidden gap-2 overflow-x-auto pb-3 lg:flex [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}>
          {chips.map((c) => (
            <Link
              key={c.label}
              href={c.href}
              className={`inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[13.5px] font-bold transition-colors ${
                chipActive(c.href) ? "bg-ink text-white" : "bg-white text-ink shadow-[inset_0_0_0_1px_var(--color-line)] hover:shadow-[inset_0_0_0_1.5px_var(--color-brand-blue)]"
              }`}
            >
              {c.dot && <span className="h-2 w-2 rounded-full bg-brand-blue" aria-hidden="true" />}
              {c.label}
            </Link>
          ))}
        </nav>

        {open && (
          <div id="mobile-menu" className="border-t border-line bg-white lg:hidden">
            <div className={`${ui.container} flex flex-col gap-1 py-4`}>
              {menu.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`rounded-2xl px-4 py-3 text-base font-bold ${isActive(l.href) ? "bg-brand-blue-50 text-brand-blue" : "text-ink"}`}
                >
                  {l.label}
                </Link>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <a href={company.phoneHref} className={`${ui.btnPrimary} px-3`}>
                  <PhoneIcon size={18} /> {d.common.callUs}
                </a>
                <a href={company.telegramHref} target="_blank" rel="noopener noreferrer" className={`${ui.btnBlue} px-3`}>
                  <TelegramIcon size={18} /> Telegram
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Telefon: qidiruv sahifa bilan birga suriladi — tepada doimiy joy egallamaydi */}
      <form action={`/${lang}/catalog`} method="get" role="search" className={`${ui.container} print:hidden pt-3 lg:hidden`}>
            <label className="relative block">
              <span className="sr-only">{d.nav.search}</span>
              <SearchIcon size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                name="q"
                type="search"
                placeholder={g.searchPh}
                className="h-12 w-full rounded-2xl border-0 bg-white pl-12 pr-4 text-[15px] text-ink shadow-[inset_0_0_0_1px_var(--color-line)] placeholder:text-muted/70 focus:bg-white focus:outline-none focus:shadow-[inset_0_0_0_2px_var(--color-brand-blue)]"
              />
            </label>
          </form>
    </>
  );
}
