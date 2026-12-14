import Link from "next/link";
import { readDB } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/format";
import { STATUS_LABEL, STATUS_STYLE } from "@/components/admin/status";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const db = await readDB();
  const active = db.orders.filter((o) => o.status !== "cancelled");
  const now = Date.now();
  const month = active.filter((o) => now - new Date(o.createdAt).getTime() < 30 * 864e5);
  const stats = [
    { label: "Yangi buyurtmalar", value: String(db.orders.filter((o) => o.status === "new").length), href: "/admin/orders?status=new", accent: "text-brand-red-600" },
    { label: "30 kunlik buyurtmalar", value: String(month.length), href: "/admin/orders", accent: "text-brand-blue" },
    { label: "30 kunlik summa", value: formatPrice(month.reduce((s, o) => s + o.total, 0), "uz"), href: "/admin/orders", accent: "text-ink" },
    { label: "Yangi arizalar", value: String(db.leads.filter((l) => l.status === "new").length), href: "/admin/leads", accent: "text-brand-red-600" },
    { label: "Mahsulotlar", value: String(db.products.length), href: "/admin/products", accent: "text-ink" },
  ];
  const latest = db.orders.slice(0, 6);

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-extrabold">Boshqaruv paneli</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-2xl border border-line bg-white p-5 hover:border-brand-blue">
            <p className="text-sm text-muted">{s.label}</p>
            <p className={`mt-1 text-2xl font-extrabold ${s.accent}`}>{s.value}</p>
          </Link>
        ))}
      </div>

      <section className="rounded-2xl border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-extrabold">Oxirgi buyurtmalar</h2>
          <Link href="/admin/orders" className="text-sm font-bold text-brand-blue">Barchasi →</Link>
        </div>
        {latest.length === 0 ? (
          <p className="p-5 text-muted">Hali buyurtmalar yo‘q. Saytdan birinchi buyurtma kelganda shu yerda paydo bo‘ladi.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-brand-blue-50 text-left text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">№</th>
                  <th className="px-5 py-3 font-semibold">Sana</th>
                  <th className="px-5 py-3 font-semibold">Mijoz</th>
                  <th className="px-5 py-3 font-semibold">Summa</th>
                  <th className="px-5 py-3 font-semibold">Holat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {latest.map((o) => (
                  <tr key={o.id}>
                    <td className="px-5 py-3 font-bold">{o.number}</td>
                    <td className="px-5 py-3 text-muted">{formatDate(o.createdAt)}</td>
                    <td className="px-5 py-3">{o.customer.name} · {o.customer.phone}</td>
                    <td className="px-5 py-3 font-semibold">{formatPrice(o.total, "uz")}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[o.status]}`}>{STATUS_LABEL[o.status]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
