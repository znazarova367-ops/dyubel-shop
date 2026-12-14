"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BoxIcon, CartIcon, ChartIcon, ExternalIcon, HomeIcon, ImageIcon, LogoutIcon, SettingsIcon, UsersIcon } from "../Icons";

export function AdminNav({ newOrders, newLeads }: { newOrders: number; newLeads: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const links = [
    { href: "/admin", label: "Boshqaruv", icon: HomeIcon, badge: 0 },
    { href: "/admin/orders", label: "Buyurtmalar", icon: CartIcon, badge: newOrders },
    { href: "/admin/products", label: "Mahsulotlar", icon: BoxIcon, badge: 0 },
    { href: "/admin/leads", label: "Arizalar", icon: UsersIcon, badge: newLeads },
    { href: "/admin/reports", label: "Hisobotlar", icon: ChartIcon, badge: 0 },
    { href: "/admin/stats", label: "Statistika", icon: UsersIcon, badge: 0 },
    { href: "/admin/content", label: "Kontent", icon: ImageIcon, badge: 0 },
    { href: "/admin/settings", label: "Sozlamalar", icon: SettingsIcon, badge: 0 },
  ];
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <aside className="border-b border-line bg-white lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
      <div className="flex h-full flex-col gap-2 p-4">
        <Link href="/admin" className="mb-2 hidden px-2 py-2 lg:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="Wool Stone" className="h-8 w-auto" />
        </Link>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Admin">
          {links.map((l) => {
            const Icon = l.icon;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                  active(l.href) ? "bg-brand-blue text-white" : "text-ink hover:bg-brand-blue-50"
                }`}
              >
                <Icon size={18} />
                {l.label}
                {l.badge > 0 && (
                  <span className="ml-auto rounded-full bg-brand-red-600 px-2 py-0.5 text-[11px] font-bold text-white">{l.badge}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto hidden flex-col gap-1 border-t border-line pt-3 lg:flex">
          <a href="/uz" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-ink hover:bg-brand-blue-50">
            <ExternalIcon size={18} /> Saytni ochish
          </a>
          <button type="button" onClick={logout} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-brand-red-600 hover:bg-brand-red-50">
            <LogoutIcon size={18} /> Chiqish
          </button>
        </div>
        <button type="button" onClick={logout} className="self-start text-sm font-semibold text-brand-red-600 lg:hidden">
          Chiqish
        </button>
      </div>
    </aside>
  );
}
