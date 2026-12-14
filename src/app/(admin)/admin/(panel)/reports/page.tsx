import { readDB } from "@/lib/db";
import { formatNumber, formatPrice } from "@/lib/format";
import { PAY_LABEL } from "@/lib/orders";
import type { Order, PaymentMethod } from "@/lib/types";
import { STATUS_LABEL } from "@/components/admin/status";

export const dynamic = "force-dynamic";

const MONTHS = ["Yan", "Fev", "Mar", "Apr", "May", "Iyun", "Iyul", "Avg", "Sen", "Okt", "Noy", "Dek"];

/** Shkala: yaxlit qadam (1, 2, 2.5, 5 × 10ⁿ) va 4–5 ta chiziq */
function niceScale(v: number): { max: number; ticks: number[] } {
  if (v <= 0) return { max: 1_000_000, ticks: [0, 250_000, 500_000, 750_000, 1_000_000] };
  const raw = v / 4;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((x) => x >= raw) ?? 10 * p;
  const max = Math.ceil(v / step) * step;
  const ticks: number[] = [];
  for (let t = 0; t <= max + 1e-6; t += step) ticks.push(t);
  return { max, ticks };
}

function shortMoney(v: number): string {
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1).replace(/\.0$/, "")} mlrd`;
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1).replace(/\.0$/, "")} mln`;
  if (v >= 1000) return `${Math.round(v / 1000)} ming`;
  return String(v);
}

export default async function Reports() {
  const db = await readDB();
  const valid: Order[] = db.orders.filter((o) => o.status !== "cancelled");

  // Oxirgi 12 oy
  const now = new Date();
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, label: `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`, sum: 0, count: 0 };
  });
  for (const o of valid) {
    const d = new Date(o.createdAt);
    const m = months.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (m) {
      m.sum += o.total;
      m.count += 1;
    }
  }
  const { max: maxSum, ticks } = niceScale(Math.max(...months.map((m) => m.sum)));

  // O'lchamlar bo'yicha (pachka va dona)
  const bySize = new Map<string, { name: string; packs: number; pieces: number; sum: number }>();
  for (const o of valid)
    for (const i of o.items) {
      const r = bySize.get(i.productId) ?? { name: i.name.uz, packs: 0, pieces: 0, sum: 0 };
      r.packs += i.qty;
      r.pieces += (i.packQty ?? 1) * i.qty;
      r.sum += i.lineTotal;
      bySize.set(i.productId, r);
    }
  const sizes = [...bySize.values()].sort((a, b) => b.packs - a.packs);
  const maxPacks = Math.max(1, ...sizes.map((s) => s.packs));

  // To'lov usullari va manbalar
  const byPay = new Map<PaymentMethod, { count: number; sum: number }>();
  for (const o of valid) {
    const r = byPay.get(o.payment) ?? { count: 0, sum: 0 };
    r.count += 1;
    r.sum += o.total;
    byPay.set(o.payment, r);
  }
  const fromBot = valid.filter((o) => o.source === "telegram").length;

  const thisMonth = months[11];
  const prevMonth = months[10];
  const totalSum = valid.reduce((s, o) => s + o.total, 0);
  const avg = valid.length ? Math.round(totalSum / valid.length) : 0;
  const paidOnline = valid.filter((o) => o.paymentStatus === "paid").length;

  const tiles = [
    { label: "Shu oy sotuv", value: formatPrice(thisMonth.sum, "uz"), sub: `O‘tgan oy: ${formatPrice(prevMonth.sum, "uz")}` },
    { label: "Shu oy buyurtmalar", value: String(thisMonth.count), sub: `O‘tgan oy: ${prevMonth.count}` },
    { label: "O‘rtacha buyurtma", value: formatPrice(avg, "uz"), sub: `Jami ${valid.length} ta buyurtma` },
    { label: "Telegram botdan", value: String(fromBot), sub: `To‘langan deb belgilangan: ${paidOnline}` },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-extrabold">Hisobotlar</h1>
        <p className="text-sm text-muted">Bekor qilingan buyurtmalar hisobga olinmaydi.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl border border-line bg-white p-5">
            <p className="text-sm text-muted">{t.label}</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-ink">{t.value}</p>
            <p className="mt-1 text-xs text-muted">{t.sub}</p>
          </div>
        ))}
      </div>

      {/* Oylik sotuv — vertikal ustunlar, bitta seriya */}
      <section className="rounded-2xl border border-line bg-white p-5 sm:p-6" aria-labelledby="monthly">
        <h2 id="monthly" className="font-extrabold">Oylik sotuv summasi, so‘m</h2>
        <p className="mb-5 text-sm text-muted">Oxirgi 12 oy · ustun ustiga olib boring — aniq summa ko‘rinadi</p>
        <div className="overflow-x-auto">
          <div className="relative min-w-[560px] pl-16 pt-3">
            <div className="relative h-64">
              {ticks.map((v) => (
                <div key={v} className="absolute inset-x-0 border-t border-line" style={{ bottom: `${(v / maxSum) * 100}%` }}>
                  <span className="absolute -left-16 -translate-y-1/2 text-xs tabular-nums text-muted">{shortMoney(v)}</span>
                </div>
              ))}
              <div className="absolute inset-0 flex items-end gap-2">
                {months.map((m, i) => (
                  <div key={m.key} className="group relative flex h-full flex-1 items-end justify-center">
                    <div
                      className={`w-full max-w-9 rounded-t ${i === 11 ? "bg-brand-red-600" : "bg-brand-blue"} transition-opacity group-hover:opacity-80`}
                      style={{ height: `${(m.sum / maxSum) * 100}%`, minHeight: m.sum > 0 ? 3 : 0 }}
                    />
                    <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-xs text-white shadow-lg group-hover:block">
                      <b>{m.label}</b>
                      <br />
                      {formatPrice(m.sum, "uz")} · {m.count} ta
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-2 flex gap-2">
              {months.map((m) => (
                <span key={m.key} className="flex-1 text-center text-[11px] text-muted">{m.label}</span>
              ))}
            </div>
          </div>
        </div>
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer font-semibold text-brand-blue">Jadval ko‘rinishi</summary>
          <table className="mt-3 w-full text-left tabular-nums">
            <thead className="text-muted">
              <tr><th className="py-1">Oy</th><th className="py-1 text-right">Buyurtmalar</th><th className="py-1 text-right">Summa</th></tr>
            </thead>
            <tbody>
              {months.map((m) => (
                <tr key={m.key} className="border-t border-line">
                  <td className="py-1">{m.label}</td>
                  <td className="py-1 text-right">{m.count}</td>
                  <td className="py-1 text-right">{formatPrice(m.sum, "uz")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* O'lchamlar bo'yicha — gorizontal ustunlar */}
        <section className="rounded-2xl border border-line bg-white p-5 sm:p-6" aria-labelledby="sizes">
          <h2 id="sizes" className="font-extrabold">Qaysi o‘lcham ko‘p sotilmoqda</h2>
          <p className="mb-5 text-sm text-muted">Sotilgan pachkalar soni</p>
          {sizes.length === 0 ? (
            <p className="text-muted">Hali sotuv yo‘q.</p>
          ) : (
            <ul className="flex flex-col gap-4">
              {sizes.map((s) => (
                <li key={s.name}>
                  <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-bold">{s.name}</span>
                    <span className="tabular-nums text-muted">
                      <b className="text-ink">{formatNumber(s.packs)}</b> pachka · {formatNumber(s.pieces)} dona
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-brand-blue-50">
                    <div className="h-3 rounded-full bg-brand-blue" style={{ width: `${(s.packs / maxPacks) * 100}%` }} />
                  </div>
                  <p className="mt-1 text-xs tabular-nums text-muted">{formatPrice(s.sum, "uz")}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* To'lov usullari va holatlar — jadval */}
        <section className="flex flex-col gap-6 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div>
            <h2 className="mb-3 font-extrabold">To‘lov usullari</h2>
            <table className="w-full text-sm tabular-nums">
              <tbody>
                {[...byPay.entries()].sort((a, b) => b[1].sum - a[1].sum).map(([m, r]) => (
                  <tr key={m} className="border-t border-line first:border-t-0">
                    <td className="py-2 font-semibold">{PAY_LABEL[m].uz}</td>
                    <td className="py-2 text-right text-muted">{r.count} ta</td>
                    <td className="py-2 text-right font-semibold">{formatPrice(r.sum, "uz")}</td>
                  </tr>
                ))}
                {byPay.size === 0 && (
                  <tr><td className="py-2 text-muted">Hali buyurtma yo‘q.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div>
            <h2 className="mb-3 font-extrabold">Buyurtma holatlari</h2>
            <ul className="grid grid-cols-2 gap-2 text-sm">
              {(Object.keys(STATUS_LABEL) as (keyof typeof STATUS_LABEL)[]).map((s) => (
                <li key={s} className="flex items-center justify-between rounded-lg bg-brand-blue-50 px-3 py-2">
                  <span>{STATUS_LABEL[s]}</span>
                  <b className="tabular-nums">{db.orders.filter((o) => o.status === s).length}</b>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
