import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicContent } from "@/lib/db";
import { isLang } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { company } from "@/lib/config";
import { CertificateGrid, PartnerStrip, PhotoGrid, Reviews } from "@/components/site/ContentBlocks";
import { BoxIcon, ChatIcon, ClockIcon, PinIcon, ShieldIcon, TagIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: getDict(lang).about.title, description: getDict(lang).about.lead, alternates: pageAlternates(lang, "/about") } : {};
}

export default async function AboutPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = getDict(lang);
  const a = d.about;
  const c = await getPublicContent();
  const icons = [ShieldIcon, TagIcon, BoxIcon, ChatIcon];

  return (
    <>
      <section className="bg-brand-blue text-white">
        <div className={`${ui.container} grid gap-8 py-14 sm:py-20 lg:grid-cols-[1.4fr_1fr] lg:items-end`}>
          <div className="flex flex-col gap-5">
            <h1 className="text-4xl font-black tracking-tight sm:text-5xl">{a.title}</h1>
            <p className="max-w-2xl text-lg text-white/90">{a.lead}</p>
            <p className="max-w-2xl text-white/80">{a.text}</p>
          </div>
          <div className="flex flex-col gap-3 rounded-2xl bg-white p-5 text-ink">
            <p className="flex items-start gap-2 font-bold">
              <PinIcon size={18} className="mt-0.5 shrink-0 text-brand-blue" /> {company.address[lang]}
            </p>
            <p className="flex items-center gap-2 font-semibold text-muted">
              <ClockIcon size={18} className="shrink-0 text-brand-blue" /> {company.hours[lang]}
            </p>
            <Link href={`/${lang}/contact`} className={`${ui.btnPrimary} mt-1`}>{d.nav.contact}</Link>
          </div>
        </div>
        <div className="h-1.5 bg-brand-red" aria-hidden="true" />
      </section>

      <section className="py-14 sm:py-16">
        <div className={ui.container}>
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {d.home.why.map((w, i) => {
              const Icon = icons[i % icons.length];
              return (
                <li key={w.t} className="flex flex-col gap-3">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${i % 2 ? "bg-brand-red-50 text-brand-red-600" : "bg-brand-blue-50 text-brand-blue"}`}>
                    <Icon size={24} />
                  </span>
                  <h2 className="text-lg font-bold">{w.t}</h2>
                  <p className="text-muted">{w.d}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {c.photos.length > 0 && (
        <section className="bg-brand-blue-50 py-14 sm:py-16">
          <div className={ui.container}>
            <h2 className={`${ui.h2} mb-8`}>{a.photos}</h2>
            <PhotoGrid photos={c.photos} lang={lang} />
          </div>
        </section>
      )}

      {c.certificates.length > 0 && (
        <section className="py-14 sm:py-16">
          <div className={ui.container}>
            <h2 className={`${ui.h2} mb-8`}>{a.certificates}</h2>
            <CertificateGrid items={c.certificates} lang={lang} openLabel={a.openPdf} />
          </div>
        </section>
      )}

      {c.partners.length > 0 && (
        <section className="border-t border-line py-14 sm:py-16">
          <div className={ui.container}>
            <h2 className={`${ui.h2} mb-8`}>{a.partners}</h2>
            <PartnerStrip partners={c.partners} lang={lang} />
          </div>
        </section>
      )}

      {c.testimonials.length > 0 && (
        <section className="bg-brand-blue-50 py-14 sm:py-16">
          <div className={ui.container}>
            <h2 className={`${ui.h2} mb-8`}>{a.reviews}</h2>
            <Reviews items={c.testimonials} />
          </div>
        </section>
      )}
    </>
  );
}
