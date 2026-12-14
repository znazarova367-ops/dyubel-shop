"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/types";
import { formatDate, formatNumber, formatPrice } from "@/lib/format";
import { ui } from "@/lib/ui";
import { PAYMENT_LABEL, STATUS_LABEL, STATUS_STYLE } from "./status";
import { PhoneIcon, SearchIcon } from "../Icons";

async function patchOrder(id: string, body: Record<string, unknown>) {
  const res = await fetch(`/api/admin/orders/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Saqlanmadi");
  return (await res.json().catch(() => ({}))) as { notified?: { channel: string; ok: boolean }[] };
}

const PAY_STATUS: Record<string, { label: string; cls: string }> = {
  paid: { label: "To‘langan", cls: "bg-brand-blue text-white" },
  pending: { label: "Onlayn to‘lov kutilmoqda", cls: "bg-brand-red-50 text-brand-red-600" },
  review: { label: "Chek tekshirilmoqda", cls: "bg-[#fff4d6] text-[#8a5a00]" },
  unpaid: { label: "To‘lanmagan", cls: "bg-gray-100 text-muted" },
  cancelled: { label: "To‘lov qaytarilgan", cls: "bg-gray-100 text-muted" },
};

function OrderCard({ order }: { order: Order }) {
  const router = useRouter();
  const [open, setOpen] = useState(order.status === "new");
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [note, setNote] = useState(order.adminNote);
  const [noteSaved, setNoteSaved] = useState(true);
  const [notice, setNotice] = useState("");
  const [paid, setPaid] = useState(order.paymentStatus === "paid");

  async function changeStatus(s: OrderStatus) {
    const prev = status;
    setStatus(s);
    setNotice("");
    try {
      const res = await patchOrder(order.id, { status: s });
      const sent = (res.notified ?? []).filter((n) => n.ok).map((n) => (n.channel === "telegram" ? "Telegram" : "SMS"));
      const wants = s === "confirmed" || s === "shipping" || s === "cancelled";
      setNotice(
        sent.length
          ? `Mijozga xabar yuborildi: ${sent.join(", ")}`
          : wants
            ? "Mijoz Telegramda kuzatmayapti va SMS ulanmagan — mijozga o‘zingiz qo‘ng‘iroq qiling."
            : "",
      );
      router.refresh();
    } catch {
      setStatus(prev);
      alert("Holat saqlanmadi");
    }
  }

  async function togglePaid(v: boolean) {
    setPaid(v);
    try {
      await patchOrder(order.id, { paid: v });
      router.refresh();
    } catch {
      setPaid(!v);
      alert("Saqlanmadi");
    }
  }

  async function saveNote() {
    try {
      await patchOrder(order.id, { adminNote: note });
      setNoteSaved(true);
    } catch {
      alert("Izoh saqlanmadi");
    }
  }

  const c = order.customer;
  return (
    <li className="rounded-2xl border border-line bg-white">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 text-left">
        <span className="text-lg font-extrabold">№{order.number}</span>
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[status]}`}>{STATUS_LABEL[status]}</span>
        {order.paymentStatus && order.paymentStatus !== "unpaid" && (
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${PAY_STATUS[order.paymentStatus].cls}`}>{PAY_STATUS[order.paymentStatus].label}</span>
        )}
        {order.source === "telegram" && <span className="rounded-full bg-brand-blue-50 px-2.5 py-1 text-xs font-bold text-brand-blue">Telegram bot</span>}
        {order.fiscal && (
          <span
            title={order.fiscal.note}
            className={`rounded-full px-2.5 py-1 text-xs font-bold ${order.fiscal.ok ? "bg-[#dcfce7] text-[#15803d]" : "bg-brand-red-50 text-brand-red-600"}`}
          >
            {order.fiscal.ok ? "Soliq cheki ✓" : "Soliq cheki ✗"}
          </span>
        )}
        <span className="text-sm text-muted">{formatDate(order.createdAt)}</span>
        <span className="text-sm font-semibold">{c.name}</span>
        <span className="text-sm">{c.phone}</span>
        <span className="ml-auto text-lg font-extrabold">{formatPrice(order.total, "uz")}</span>
      </button>
      {open && (
        <div className="grid gap-6 border-t border-line p-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="overflow-x-auto">
            {order.fiscal && (
              <p className={`mb-3 text-sm font-semibold ${order.fiscal.ok ? "text-[#15803d]" : "text-brand-red-600"}`}>
                Soliq cheki: {order.fiscal.note}
                {order.fiscal.ok && (
                  <>
                    {" · "}
                    <a href={`/api/admin/orders/${order.id}/receipt`} target="_blank" rel="noopener noreferrer" className="underline">
                      chekni ochish
                    </a>
                  </>
                )}
              </p>
            )}
            <table className="w-full min-w-[480px] text-sm">
              <thead className="text-left text-muted">
                <tr>
                  <th className="pb-2 font-semibold">Mahsulot</th>
                  <th className="pb-2 text-right font-semibold">Narx</th>
                  <th className="pb-2 text-right font-semibold">Miqdor</th>
                  <th className="pb-2 text-right font-semibold">Jami</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {order.items.map((i) => (
                  <tr key={i.productId}>
                    <td className="py-2">
                      <span className="font-semibold">{i.name.uz}</span>
                      {i.wholesale && <span className="ml-2 rounded bg-brand-blue px-1.5 py-0.5 text-[10px] font-bold text-white">ULGURJI</span>}
                      <span className="block text-xs text-muted">{i.sku}</span>
                    </td>
                    <td className="py-2 text-right">{formatPrice(i.price, "uz")}</td>
                    <td className="py-2 text-right">
                      {i.qty} {i.unit.uz}
                      {i.packQty ? <span className="block text-xs text-muted">{formatNumber(i.packQty * i.qty)} dona</span> : null}
                    </td>
                    <td className="py-2 text-right font-semibold">{formatPrice(i.lineTotal, "uz")}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={3} className="pt-3 text-right font-bold">Jami:</td>
                  <td className="pt-3 text-right text-base font-extrabold">{formatPrice(order.total, "uz")}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <div className="flex flex-col gap-4 text-sm">
            <dl className="grid grid-cols-[110px_1fr] gap-x-3 gap-y-1.5">
              <dt className="text-muted">Mijoz</dt><dd className="font-semibold">{c.name}{c.company ? `, ${c.company}` : ""}</dd>
              <dt className="text-muted">Telefon</dt>
              <dd><a href={`tel:${c.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1 font-bold text-brand-blue"><PhoneIcon size={14} />{c.phone}</a></dd>
              <dt className="text-muted">Mashina</dt><dd className="font-bold uppercase">{c.carNumber || "—"}</dd>
              <dt className="text-muted">To‘lov</dt><dd>{PAYMENT_LABEL[order.payment] ?? "—"}</dd>
              {c.inn && (<><dt className="text-muted">STIR</dt><dd className="font-semibold">{c.inn}</dd></>)}
              {c.comment && (<><dt className="text-muted">Izoh</dt><dd className="whitespace-pre-line">{c.comment}</dd></>)}
              <dt className="text-muted">Til</dt><dd>{order.lang.toUpperCase()}</dd>
              <dt className="text-muted">Kuzatuv</dt><dd>{order.telegramChatId ? "Telegramda kuzatmoqda" : "—"}</dd>
            </dl>
            {order.receipt && (
              <a
                href={`/api/uploads/${order.receipt.file}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2.5 font-semibold hover:border-brand-blue"
              >
                <span>🧾 Mijoz cheki · {formatDate(order.receipt.at)}</span>
                <span className={`text-xs font-bold ${order.receipt.status === "ok" ? "text-brand-blue" : order.receipt.status === "rejected" ? "text-brand-red-600" : "text-[#8a5a00]"}`}>
                  {order.receipt.status === "ok" ? "Tasdiqlangan" : order.receipt.status === "rejected" ? "Rad etilgan" : "Tekshirish kerak"} ↗
                </span>
              </a>
            )}
            <label className="flex items-center gap-3 rounded-lg border border-line px-3 py-2.5 font-semibold">
              <input type="checkbox" checked={paid} onChange={(e) => togglePaid(e.target.checked)} className="h-5 w-5 accent-brand-blue" />
              To‘lov qabul qilindi
            </label>
            <div>
              <label className={ui.label} htmlFor={`st-${order.id}`}>Holat</label>
              <select id={`st-${order.id}`} value={status} onChange={(e) => changeStatus(e.target.value as OrderStatus)} className={ui.input}>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                ))}
              </select>
              {notice && <p role="status" className="mt-2 text-sm font-semibold text-brand-blue">{notice}</p>}
              {(order.notifications?.length ?? 0) > 0 && (
                <ul className="mt-2 flex flex-col gap-1 text-xs text-muted">
                  {order.notifications!.map((n, i) => (
                    <li key={i}>
                      {formatDate(n.at)} · {STATUS_LABEL[n.status]} → {n.channel === "telegram" ? "Telegram" : "SMS"} {n.ok ? "✓" : "✗"}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <label className={ui.label} htmlFor={`note-${order.id}`}>Menejer izohi</label>
              <textarea
                id={`note-${order.id}`}
                rows={2}
                className={ui.textarea}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setNoteSaved(false);
                }}
                onBlur={() => !noteSaved && saveNote()}
                placeholder="Faqat admin ko‘radi"
              />
            </div>
          </div>
        </div>
      )}
    </li>
  );
}

export function OrdersTable({ orders, initialStatus }: { orders: Order[]; initialStatus: OrderStatus | "" }) {
  const [status, setStatus] = useState<OrderStatus | "">(initialStatus);
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const nq = q.toLowerCase().replace(/\s/g, "");
    return orders.filter(
      (o) =>
        (!status || o.status === status) &&
        (!nq || `${o.number}${o.customer.name}${o.customer.phone}${o.customer.company}${o.customer.carNumber ?? ""}`.toLowerCase().replace(/\s/g, "").includes(nq)),
    );
  }, [orders, status, q]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Qidirish</span>
          <SearchIcon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Raqam, ism, telefon yoki mashina raqami" className={`${ui.input} pl-10`} />
        </label>
        <div className="flex gap-1 overflow-x-auto" role="group" aria-label="Holat bo‘yicha">
          {(["", ...ORDER_STATUSES] as const).map((s) => (
            <button
              key={s || "all"}
              type="button"
              onClick={() => setStatus(s)}
              aria-pressed={status === s}
              className={`h-12 shrink-0 rounded-lg px-4 text-sm font-bold ${status === s ? "bg-brand-blue text-white" : "border border-line bg-white text-ink"}`}
            >
              {s ? STATUS_LABEL[s] : "Barchasi"} ({s ? orders.filter((o) => o.status === s).length : orders.length})
            </button>
          ))}
        </div>
      </div>
      {list.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white p-10 text-center text-muted">Buyurtmalar yo‘q</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {list.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </ul>
      )}
    </div>
  );
}
