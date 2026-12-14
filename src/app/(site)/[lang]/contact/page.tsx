import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { company } from "@/lib/config";
import { LeadForm } from "@/components/site/LeadForm";
import { ClockIcon, MailIcon, PhoneIcon, PinIcon, TelegramIcon } from "@/components/Icons";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: getDict(lang).contact.title, description: getDict(lang).contact.text, alternates: pageAlternates(lang, "/contact") } : {};
}

export default async function ContactPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = getDict(lang);

  const items = [
    { icon: PhoneIcon, label: d.contact.phone, value: company.phone, href: company.phoneHref },
    { icon: TelegramIcon, label: d.contact.telegram, value: `@${company.telegram}`, href: company.telegramHref, external: true },
    { icon: MailIcon, label: d.contact.email, value: company.email, href: `mailto:${company.email}` },
    { icon: PinIcon, label: d.contact.address, value: company.address[lang], href: company.mapHref, external: true },
    { icon: ClockIcon, label: d.contact.hours, value: company.hours[lang] },
  ];

  return (
    <div className={`${ui.container} py-10 sm:py-14`}>
      <div className="mb-10 flex flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{d.contact.title}</h1>
        <p className="max-w-2xl text-muted">{d.contact.text}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div className="flex flex-col gap-4">
          <ul className="flex flex-col divide-y divide-line rounded-[22px] shadow-[inset_0_0_0_1px_var(--color-line)] bg-white">
            {items.map((it) => {
              const Icon = it.icon;
              const content = (
                <>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-blue-50 text-brand-blue">
                    <Icon size={20} />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-sm text-muted">{it.label}</span>
                    <span className="font-bold">{it.value}</span>
                  </span>
                </>
              );
              return (
                <li key={it.label}>
                  {it.href ? (
                    <a
                      href={it.href}
                      className="flex items-center gap-4 p-4 hover:bg-brand-blue-50/60"
                      {...(it.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {content}
                    </a>
                  ) : (
                    <div className="flex items-center gap-4 p-4">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="grid grid-cols-2 gap-3">
            <a href={company.phoneHref} className={ui.btnPrimary}>
              <PhoneIcon size={18} /> {d.common.callUs}
            </a>
            <a href={company.telegramHref} target="_blank" rel="noopener noreferrer" className={ui.btnBlue}>
              <TelegramIcon size={18} /> Telegram
            </a>
          </div>
        </div>

        <div className="rounded-2xl bg-brand-blue-50 p-6 sm:p-8">
          <h2 className="text-2xl font-extrabold">{d.contact.formTitle}</h2>
          <p className="mb-6 mt-1 text-muted">{d.contact.formText}</p>
          <LeadForm type="contact" lang={lang} fields={["message"]} labels={{ message: d.contact.message }} />
        </div>
      </div>

      <section aria-label={d.contact.address} className="mt-10 overflow-hidden rounded-[22px] shadow-[inset_0_0_0_1px_var(--color-line)] bg-white">
        <div className="relative aspect-[4/3] w-full sm:aspect-[21/9]">
          <iframe
            src={company.mapEmbed}
            title={company.address[lang]}
            className="absolute inset-0 h-full w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4">
          <p className="flex items-start gap-2 font-bold">
            <PinIcon size={18} className="mt-0.5 shrink-0 text-brand-blue" /> {company.address[lang]}
          </p>
          <a href={company.mapHref} target="_blank" rel="noopener noreferrer" className={ui.btnOutline}>
            {lang === "uz" ? "Yandex Xaritada ochish" : "Открыть в Яндекс Картах"}
          </a>
        </div>
      </section>
    </div>
  );
}
