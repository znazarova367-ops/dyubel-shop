"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import type { L10n, Lang } from "@/lib/types";
import { od } from "@/lib/i18n-orders";
import { formatPrice, t } from "@/lib/format";
import { loadOrders, rememberOrder } from "@/lib/myOrders";
import { ui } from "@/lib/ui";
import { ArrowRightIcon, BoxIcon } from "../Icons";

type Summary = {
  id: string;
  token: string;
  number: number;
  createdAt: string;
  status: string;
  payment: string;
  paymentStatus: string;
  total: number;
  items: { name: L10n; qty: number; unit: L10n; size: string }[];
};

/** Toshkent vaqti: 29.10.2026, 14:05 */
function when(iso: string): string {
  const d = new Date(new Date(iso).getTime() + 5 * 3600_000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getUTCDate())}.${p(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}, ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
}

const STATUS_CLS: Record<string, string> = {
  new: "bg-brand-blue-50 text-brand-blue",
  confirmed: "bg-brand-blue-50 text-brand-blue",
  shipping: "bg-brand-blue text-white",
  done: "bg-[#e7f7ee] text-[#15803d]",
  cancelled: "bg-[#f3f4f8] text-muted",
};

export function MyOrders({ lang }: { lang: Lang }) {
  const o = od(lang);
  const [list, setList] = useState<Summary[] | null>(null);
  const [err, setErr] = useState(false);
  const [num, setNum] = useState("");
  const [phone, setPhone] = useState("");
  const [findMsg, setFindMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const saved = loadOrders();
    if (!saved.length) {
      setList([]);
      return;
    }
    try {
      const res = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orders: saved.map(({ id, token }) => ({ id, token })) }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error();
      const orders = (json.orders as Summary[]).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setList(orders);
    } catch {
      setErr(true);
      setList([]);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function find(e: FormEvent) {
    e.preventDefault();
    setFindMsg("");
    setBusy(true);
    try {
      const res = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: num, phone }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 404 || res.status === 400) setFindMsg(o.notFound);
      else if (!res.ok) setFindMsg(o.error);
      else {
        rememberOrder({ id: json.order.id, token: json.order.token, number: json.order.number });
        setNum("");
        setPhone("");
        await refresh();
      }
    } catch {
      setFindMsg(o.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    // ym-hide-content: Yandex Vebvizor yozuvlarida buyurtmalar ro'yxati (ism, telefon) ko'rinmaydi
    <div data-clarity-mask="true" className="ym-hide-content grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-3">
        {list === null ? (
          <p className="rounded-[22px] bg-white p-6 font-semibold text-muted shadow-[inset_0_0_0_1px_var(--color-line)]">{o.loading}</p>
        ) : list.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-[26px] bg-white p-10 text-center shadow-[inset_0_0_0_1px_var(--color-line)]">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-blue-50 text-brand-blue">
              <BoxIcon size={26} />
            </span>
            <p className="text-lg font-extrabold">{err ? o.error : o.empty}</p>
            <p className="text-muted">{o.emptyText}</p>
            <Link href={`/${lang}/catalog`} className={`${ui.btnPrimary} mt-2`}>
              {o.toCatalog} <ArrowRightIcon size={18} />
            </Link>
          </div>
        ) : (
          list.map((x) => (
            <Link
              key={x.id}
              href={`/${lang}/pay/${x.id}?t=${x.token}`}
              className="group flex flex-col gap-3 rounded-[22px] bg-white p-5 shadow-[inset_0_0_0_1px_var(--color-line)] transition-shadow hover:shadow-[inset_0_0_0_2px_var(--color-brand-blue)] sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-lg font-black tracking-[-0.02em]">{t(o.order, { n: x.number })}</p>
                  <p className="text-sm font-semibold text-muted">{when(x.createdAt)}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${STATUS_CLS[x.status] ?? STATUS_CLS.new}`}>{o.status[x.status] ?? x.status}</span>
                  {x.status !== "cancelled" && (
                    <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${x.paymentStatus === "paid" ? "bg-[#e7f7ee] text-[#15803d]" : "bg-[#f3f4f8] text-muted"}`}>
                      {x.payment === "pickup" && x.paymentStatus !== "paid" ? o.payPickup : (o.pay[x.paymentStatus] ?? x.paymentStatus)}
                    </span>
                  )}
                </div>
              </div>
              <ul className="flex flex-col gap-1 text-sm text-ink">
                {x.items.map((i, k) => (
                  <li key={k} className="flex justify-between gap-3">
                    <span>{i.name[lang]}</span>
                    <span className="shrink-0 font-bold">{i.qty} {i.unit[lang]}</span>
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between border-t border-line pt-3">
                <span className="text-xl font-black tabular-nums">{formatPrice(x.total, lang)}</span>
                <span className="inline-flex items-center gap-1 text-sm font-extrabold text-brand-blue group-hover:text-brand-red-600">
                  {o.open} <ArrowRightIcon size={16} />
                </span>
              </div>
            </Link>
          ))
        )}
      </div>

      <form onSubmit={find} className="flex h-fit flex-col gap-3 rounded-[22px] bg-white p-5 shadow-[inset_0_0_0_1px_var(--color-line)] sm:p-6">
        <p className="font-extrabold">{o.findTitle}</p>
        <p className="text-sm text-muted">{o.findText}</p>
        <div>
          <label htmlFor="f-num" className={ui.label}>{o.number}</label>
          <input id="f-num" inputMode="numeric" required className={ui.input} placeholder="1001" value={num} onChange={(e) => setNum(e.target.value)} />
        </div>
        <div>
          <label htmlFor="f-phone" className={ui.label}>{o.phone}</label>
          <input id="f-phone" inputMode="tel" required data-clarity-mask="true" className={`${ui.input} ym-disable-keys`} placeholder="+998 90 123 45 67" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <button type="submit" disabled={busy} className={ui.btnBlue}>{o.find}</button>
        {findMsg && <p role="alert" className="text-sm font-bold text-brand-red-600">{findMsg}</p>}
        <p className="text-xs text-muted">{o.bot}</p>
      </form>
    </div>
  );
}
