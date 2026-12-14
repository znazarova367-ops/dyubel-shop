import { readStats, tashkentDay, type DayStats } from "@/lib/stats";
import { SITE_URL } from "@/lib/config";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

const PAGE_NAMES: Record<string, string> = {
  "": "Bosh sahifa",
  "/catalog": "Katalog",
  "/calculator": "Kalkulyator",
  "/cart": "Savatcha",
  "/orders": "Mening buyurtmalarim",
  "/wholesale": "Ulgurji va dilerlik",
  "/contact": "Aloqa",
  "/guide": "O‘rnatish",
  "/faq": "Savol-javob",
  "/about": "Biz haqimizda",
  "/videos": "Woolstone TV",
  "/oferta": "Oferta",
};

function pageName(p: string): string {
  const lang = p.slice(1, 3).toUpperCase();
  const rest = p.slice(3).replace(/\/$/, "");
  if (rest.startsWith("/product/")) return `Mahsulot: ${rest.slice(9).replace("dyubel-zont-", "").replace("x", "×")} (${lang})`;
  if (rest.startsWith("/pay/")) return `Buyurtma sahifasi (${lang})`;
  return `${PAGE_NAMES[rest] ?? rest} (${lang})`;
}

function niceMax(v: number): number {
  if (v <= 4) return 4;
  const p = Math.pow(10, Math.floor(Math.log10(v / 4)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((x) => x >= v / 4) ?? 10 * p;
  return Math.ceil(v / step) * step;
}

function sumRange(days: Record<string, DayStats>, keys: string[]) {
  const u = new Set<string>();
  let v = 0;
  const p: Record<string, number> = {};
  const s: Record<string, number> = {};
  const d: Record<string, number> = {};
  for (const k of keys) {
    const x = days[k];
    if (!x) continue;
    v += x.v;
    x.u.forEach((id) => u.add(id));
    for (const [a, n] of Object.entries(x.p)) {
      const key = a.startsWith("/uz/pay/") || a.startsWith("/ru/pay/") ? a.slice(0, 7) : a;
      p[key] = (p[key] ?? 0) + n;
    }
    for (const [a, n] of Object.entries(x.s)) s[a] = (s[a] ?? 0) + n;
    for (const [a, n] of Object.entries(x.d)) d[a] = (d[a] ?? 0) + n;
  }
  return { visitors: u.size, views: v, pages: p, sources: s, devices: d };
}

const top = (r: Record<string, number>, n = 10) => Object.entries(r).sort((a, b) => b[1] - a[1]).slice(0, n);

export default async function StatsPage() {
  const st = await readStats();
  const days = st.days ?? {};
  const now = Date.now();
  const dayKey = (back: number) => tashkentDay(now - back * 86400_000);
  const last = (n: number) => Array.from({ length: n }, (_, i) => dayKey(n - 1 - i));

  const today = sumRange(days, [dayKey(0)]);
  const yesterday = sumRange(days, [dayKey(1)]);
  const week = sumRange(days, last(7));
  const month = sumRange(days, last(30));

  const chart = last(30).map((k) => ({ k, u: days[k]?.u.length ?? 0, v: days[k]?.v ?? 0 }));
  const max = niceMax(Math.max(...chart.map((c) => c.u)));
  const ticks = [0, max / 4, max / 2, (max * 3) / 4, max];

  const tiles = [
    { label: "Bugun", value: today.visitors, sub: `${formatNumber(today.views)} sahifa ko‘rildi` },
    { label: "Kecha", value: yesterday.visitors, sub: `${formatNumber(yesterday.views)} sahifa ko‘rildi` },
    { label: "7 kun", value: week.visitors, sub: `${formatNumber(week.views)} sahifa ko‘rildi` },
    { label: "30 kun", value: month.visitors, sub: `${formatNumber(month.views)} sahifa ko‘rildi` },
  ];
  const srcTotal = Object.values(month.sources).reduce((a, b) => a + b, 0) || 1;
  const pageTotal = Object.values(month.pages).reduce((a, b) => a + b, 0) || 1;
  const mob = month.devices.mobile ?? 0;
  const desk = month.devices.desktop ?? 0;
  const devTotal = mob + desk || 1;

  const card = "rounded-2xl border border-line bg-white p-5 sm:p-6";
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-extrabold">Tashrif statistikasi</h1>
        <p className="text-sm text-muted">Saytga necha kishi kirdi, qaysi sahifalarni ko‘rdi va qayerdan keldi. Robotlar hisobga olinmaydi. Ma’lumot 15 soniyada yangilanadi.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className={card}>
            <p className="text-sm text-muted">{t.label} · tashrifchi</p>
            <p className="mt-1 text-3xl font-extrabold tabular-nums">{formatNumber(t.value)}</p>
            <p className="mt-1 text-xs text-muted">{t.sub}</p>
          </div>
        ))}
      </div>

      <section className={card} aria-labelledby="daily">
        <h2 id="daily" className="font-extrabold">Kunlik tashrifchilar</h2>
        <p className="mb-5 text-sm text-muted">Oxirgi 30 kun · ustun ustiga olib boring</p>
        <div className="overflow-x-auto">
          <div className="relative min-w-[640px] pl-10 pt-3">
            <div className="relative h-56">
              {ticks.map((v) => (
                <div key={v} className="absolute inset-x-0 border-t border-line" style={{ bottom: `${(v / max) * 100}%` }}>
                  <span className="absolute -left-10 -translate-y-1/2 text-xs tabular-nums text-muted">{formatNumber(v)}</span>
                </div>
              ))}
              <div className="absolute inset-0 flex items-end gap-[3px]">
                {chart.map((c, i) => (
                  <div key={c.k} className="group relative flex h-full flex-1 items-end justify-center">
                    <div
                      className={`w-full max-w-5 rounded-t ${i === chart.length - 1 ? "bg-brand-red-600" : "bg-brand-blue"} group-hover:opacity-80`}
                      style={{ height: `${(c.u / max) * 100}%`, minHeight: c.u > 0 ? 3 : 0 }}
                    />
                    <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-xs text-white shadow-lg group-hover:block">
                      <b>{c.k.slice(8, 10)}.{c.k.slice(5, 7)}</b>
                      <br />
                      {c.u} tashrifchi · {c.v} ko‘rish
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-2 flex gap-[3px]">
              {chart.map((c, i) => (
                <span key={c.k} className="flex-1 text-center text-[10px] text-muted">{i % 3 === 0 || i === chart.length - 1 ? c.k.slice(8, 10) : ""}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card}>
          <h2 className="mb-1 font-extrabold">Qayerdan kelishdi</h2>
          <p className="mb-4 text-sm text-muted">30 kun · yangi kirishlar</p>
          {top(month.sources).length === 0 ? (
            <p className="text-sm text-muted">Hozircha ma’lumot yo‘q.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {top(month.sources).map(([k, n]) => (
                <li key={k}>
                  <div className="mb-1 flex justify-between text-sm"><span className="font-semibold">{k}</span><span className="tabular-nums text-muted">{n} · {Math.round((n / srcTotal) * 100)}%</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#f3f4f8]"><div className="h-full rounded-full bg-brand-blue" style={{ width: `${(n / srcTotal) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs text-muted">
            Instagram/Telegram reklamasi qaysi biri ishlayotganini bilish uchun havolaga belgi qo‘shing: <b>{SITE_URL.replace(/^https?:\/\//, "")}/uz?utm_source=instagram</b>
          </p>
        </section>

        <section className={card}>
          <h2 className="mb-1 font-extrabold">Ko‘p ko‘rilgan sahifalar</h2>
          <p className="mb-4 text-sm text-muted">30 kun</p>
          {top(month.pages).length === 0 ? (
            <p className="text-sm text-muted">Hozircha ma’lumot yo‘q.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {top(month.pages).map(([k, n]) => (
                <li key={k}>
                  <div className="mb-1 flex justify-between gap-3 text-sm"><span className="truncate font-semibold">{pageName(k)}</span><span className="shrink-0 tabular-nums text-muted">{formatNumber(n)}</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#f3f4f8]"><div className="h-full rounded-full bg-brand-red-600" style={{ width: `${(n / pageTotal) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-6 border-t border-line pt-4">
            <p className="mb-2 text-sm font-extrabold">Qurilma</p>
            <div className="flex h-3 overflow-hidden rounded-full bg-[#f3f4f8]">
              <div className="bg-brand-blue" style={{ width: `${(mob / devTotal) * 100}%` }} />
              <div className="bg-brand-red-600" style={{ width: `${(desk / devTotal) * 100}%` }} />
            </div>
            <p className="mt-2 text-sm text-muted">
              <span className="font-bold text-brand-blue">Telefon {Math.round((mob / devTotal) * 100)}%</span> · <span className="font-bold text-brand-red-600">Kompyuter {Math.round((desk / devTotal) * 100)}%</span>
            </p>
          </div>
        </section>
      </div>

      <section className={card}>
        <h2 className="mb-1 font-extrabold">Batafsilroq statistika (ixtiyoriy)</h2>
        <p className="text-sm text-muted">
          Shahar, yosh, saytda qancha vaqt o‘tkazgani, mijoz nimani bosgani videosi kerak bo‘lsa — <b>Yandex Metrika</b> (metrika.yandex.ru) yoki <b>Google Analytics</b> ni ulang va hisoblagich raqamini
          Render → Environment ga <code>YANDEX_METRIKA_ID</code> yoki <code>GOOGLE_ANALYTICS_ID</code> nomi bilan yozing.
        </p>
      </section>
    </div>
  );
}
