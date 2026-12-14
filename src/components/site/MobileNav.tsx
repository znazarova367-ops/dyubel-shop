"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/types";
import { gp } from "@/lib/i18n-gp";
import { getDict } from "@/lib/i18n";
import { useCart } from "./CartProvider";
import { BoxIcon, CartIcon, HomeIcon } from "../Icons";

function GridIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.1} aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" />
    </svg>
  );
}

/** Telefonda pastki menyu (ilovalardagidek) */
export function MobileNav({ lang }: { lang: Lang }) {
  const g = gp(lang);
  const d = getDict(lang);
  const pathname = usePathname() || `/${lang}`;
  const { count, ready } = useCart();
  const items = [
    { href: `/${lang}`, label: g.home, Icon: HomeIcon, exact: true },
    { href: `/${lang}/catalog`, label: d.nav.catalog, Icon: GridIcon },
    { href: `/${lang}/cart`, label: g.cart, Icon: CartIcon, badge: ready ? count : 0 },
    { href: `/${lang}/orders`, label: g.orders, Icon: BoxIcon },
  ];
  return (
    <nav
      aria-label="Pastki menyu"
      className="print:hidden fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-white/92 px-2 pb-[max(env(safe-area-inset-bottom),10px)] pt-2 backdrop-blur-xl lg:hidden"
    >
      {items.map(({ href, label, Icon, exact, badge }) => {
        const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link key={href} href={href} {...(href.endsWith("/cart") ? { "data-cart-target-m": "" } : {})} className={`relative flex flex-col items-center gap-1 py-1 text-[11px] font-bold ${active ? "text-brand-blue" : "text-muted"}`}>
            <Icon size={22} />
            {!!badge && (
              <span className="absolute left-1/2 top-0 ml-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-red px-1 text-[10px] font-extrabold text-white">
                {badge}
              </span>
            )}
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
