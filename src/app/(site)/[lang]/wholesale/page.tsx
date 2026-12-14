import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { company } from "@/lib/config";
import { LeadForm } from "@/components/site/LeadForm";
import { BoxIcon, ChartIcon, PhoneIcon, TagIcon, UsersIcon } from "@/components/Icons";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: getDict(lang).wholesale.title, description: getDict(lang).wholesale.text, alternates: pageAlternates(lang, "/wholesale") } : {};
}

export default async function WholesalePage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = getDict(lang);
  const icons = [TagIcon, UsersIcon, BoxIcon, ChartIcon];

  return (
    <>
      <section className="bg-brand-blue text-white">
        <div className={`${ui.container} relative flex flex-col gap-5 overflow-hidden py-14 sm:py-20`}>
          <div className="absolute -right-24 -top-24 hidden h-96 w-96 rounded-full bg-white/10 md:block" aria-hidden="true" />
          <span className="relative text-xs font-bold uppercase tracking-[0.14em] text-white/80">B2B</span>
          <h1 className="relative max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-5xl">{d.wholesale.title}</h1>
          <p className="relative max-w-2xl text-lg text-white/85">{d.wholesale.text}</p>
          <div className="relative flex flex-col gap-3 sm:flex-row">
            <a href="#ariza" className={`${ui.btnPrimary} h-14 px-8`}>{d.wholesale.formTitle}</a>
            <a href={company.phoneHref} className={`${ui.btnOutlineWhite} h-14 px-8`}>
              <PhoneIcon size={18} /> {company.phone}
            </a>
          </div>
        </div>
        <div className="h-1.5 bg-brand-red" aria-hidden="true" />
      </section>

      <section className="py-16 sm:py-20">
        <div className={ui.container}>
          <h2 className={`${ui.h2} mb-10`}>{d.wholesale.benefitsTitle}</h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {d.wholesale.benefits.map((b, i) => {
              const Icon = icons[i % icons.length];
              return (
                <li key={b.t} className="flex flex-col gap-3 rounded-[22px] shadow-[inset_0_0_0_1px_var(--color-line)] bg-white p-6">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-blue-50 text-brand-blue">
                    <Icon size={24} />
                  </span>
                  <h3 className="text-lg font-bold">{b.t}</h3>
                  <p className="text-muted">{b.d}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="bg-brand-blue-50 py-16 sm:py-20">
        <div className={`${ui.container} grid gap-10 lg:grid-cols-2`}>
          <div className="flex flex-col gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-brand-red-600">
              <BoxIcon size={24} />
            </span>
            <h2 className={ui.h2}>{d.wholesale.tiersTitle}</h2>
            <p className="text-lg text-muted">{d.wholesale.tiersText}</p>
            <Link href={`/${lang}/catalog`} className={`${ui.btnBlue} self-start`}>{d.nav.catalog}</Link>
          </div>
          <div>
            <h2 className="mb-6 text-2xl font-extrabold">{d.wholesale.howTitle}</h2>
            <ol className="flex flex-col gap-4">
              {d.wholesale.how.map((s, i) => (
                <li key={s.t} className="flex gap-4 rounded-2xl bg-white p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-blue text-lg font-black text-white">{i + 1}</span>
                  <div>
                    <h3 className="font-bold">{s.t}</h3>
                    <p className="text-muted">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="ariza" className="scroll-mt-32 py-16 sm:py-20">
        <div className={`${ui.container} grid gap-10 lg:grid-cols-[1fr_1.3fr]`}>
          <div className="flex flex-col gap-3">
            <h2 className={ui.h2}>{d.wholesale.formTitle}</h2>
            <p className="text-lg text-muted">{d.wholesale.formText}</p>
          </div>
          <div className="rounded-[22px] shadow-[inset_0_0_0_1px_var(--color-line)] bg-white p-6 sm:p-8">
            <LeadForm
              type="dealer"
              lang={lang}
              fields={["company", "city", "message"]}
              labels={{ company: d.wholesale.company, city: d.wholesale.city, message: d.wholesale.message }}
            />
          </div>
        </div>
      </section>
    </>
  );
}
