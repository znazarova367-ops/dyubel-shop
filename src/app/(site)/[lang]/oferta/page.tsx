import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { bankReady, isLang } from "@/lib/types";
import { ui } from "@/lib/ui";
import { company } from "@/lib/config";
import { readDB } from "@/lib/db";
import { OFERTA } from "@/lib/oferta";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: OFERTA[lang].title, alternates: pageAlternates(lang, "/oferta") } : {};
}

export default async function OfertaPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const o = OFERTA[lang];
  const bank = (await readDB()).settings.bank;
  const uz = lang === "uz";
  const rows: [string, string][] = [
    [uz ? "Nomi" : "Наименование", bankReady(bank) ? bank.company : company.legalName],
    ...(bankReady(bank)
      ? ([
          [uz ? "STIR" : "ИНН", bank.inn],
          [uz ? "Hisob raqami" : "Р/с", bank.account],
          [uz ? "Bank" : "Банк", bank.bankName],
          [uz ? "MFO" : "МФО", bank.mfo],
        ] as [string, string][])
      : []),
    [uz ? "Manzil" : "Адрес", company.address[lang]],
    [uz ? "Telefon" : "Телефон", company.phone],
    ["E-mail", company.email],
  ];
  return (
    <div className={`${ui.container} max-w-3xl py-10 sm:py-14`}>
      <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{o.title}</h1>
      <p className="mb-8 mt-2 text-sm text-muted">{o.updated}</p>
      <div className="flex flex-col gap-7">
        {o.sections.map((s) => (
          <section key={s.h}>
            <h2 className="mb-2 text-lg font-extrabold">{s.h}</h2>
            {s.p.map((p) => (
              <p key={p} className="mb-2 leading-relaxed text-ink/90">{p}</p>
            ))}
          </section>
        ))}
        <section className="rounded-2xl border-2 border-brand-blue p-5 sm:p-6">
          <h2 className="mb-3 text-lg font-extrabold">{o.req}</h2>
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-sm font-semibold text-muted">{k}</dt>
                <dd className="font-bold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
