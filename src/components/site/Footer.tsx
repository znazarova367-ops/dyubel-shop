import Link from "next/link";
import type { Lang } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { gp } from "@/lib/i18n-gp";
import { company } from "@/lib/config";
import { ui } from "@/lib/ui";
import { MailIcon, PhoneIcon, PinIcon, TelegramIcon } from "../Icons";

export function Footer({ lang }: { lang: Lang }) {
  const d = getDict(lang);
  const g = gp(lang);
  return (
    <footer className="print:hidden mt-auto border-t border-line bg-white">
      <div className={`${ui.container} grid gap-8 py-10 sm:grid-cols-2 sm:gap-10 sm:py-14 lg:grid-cols-4`}>
        <div className="flex flex-col gap-4 lg:col-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span className="flex flex-col gap-1.5 self-start">
            <img src="/images/logo.png" alt="Woolstone" width={459} height={107} className="h-9 w-auto self-start" />
            <span className="text-[11px] font-extrabold uppercase leading-none tracking-[0.2em] text-brand-blue">{company.siteName}</span>
          </span>
          <p className="max-w-sm text-sm text-muted sm:text-base">{d.footer.about}</p>
        </div>
        <div>
          <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-brand-red-600">{d.footer.sections}</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[15px] font-medium sm:flex sm:flex-col sm:text-base">
            <li><Link className="hover:text-brand-blue" href={`/${lang}/catalog`}>{d.nav.catalog}</Link></li>
            <li><Link className="hover:text-brand-blue" href={`/${lang}/calculator`}>{d.nav.calculator}</Link></li>
            <li><Link className="hover:text-brand-blue" href={`/${lang}/guide`}>{d.nav.guide}</Link></li>
            <li><Link className="hover:text-brand-blue" href={`/${lang}/blog/dyubel-zont-olchamini-tanlash`}>{g.chipSize}</Link></li>
            <li><Link className="hover:text-brand-blue" href={`/${lang}/blog`}>{g.blogNav}</Link></li>
            <li><Link className="hover:text-brand-blue" href={`/${lang}/videos`}>Woolstone TV</Link></li>
            <li><Link className="hover:text-brand-blue" href={`/${lang}/faq`}>{d.nav.faq}</Link></li>
            <li><Link className="hover:text-brand-blue" href={`/${lang}/about`}>{d.nav.about}</Link></li>
            <li><Link className="hover:text-brand-blue" href={`/${lang}/wholesale`}>{d.nav.wholesale}</Link></li>
            <li><Link className="hover:text-brand-blue" href={`/${lang}/contact`}>{d.nav.contact}</Link></li>
            <li><Link className="hover:text-brand-blue" href={`/${lang}/cart`}>{d.nav.cart}</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-brand-red-600">{d.footer.contacts}</h2>
          <ul className="flex flex-col gap-3 font-medium">
            <li><a className="flex items-center gap-2 text-lg font-bold hover:text-brand-blue" href={company.phoneHref}><PhoneIcon size={18} className="text-brand-blue" />{company.phone}</a></li>
            <li><a className="flex items-center gap-2 hover:text-brand-blue" href={`mailto:${company.email}`}><MailIcon size={18} className="text-brand-blue" />{company.email}</a></li>
            <li><a className="flex items-center gap-2 hover:text-brand-blue" href={company.telegramHref} target="_blank" rel="noopener noreferrer"><TelegramIcon size={18} className="text-brand-blue" />@{company.telegram}</a></li>
            <li className="flex items-start gap-2 text-muted"><PinIcon size={18} className="mt-0.5 shrink-0 text-brand-blue" />{company.address[lang]}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className={`${ui.container} flex flex-col gap-2 py-5 text-sm text-muted sm:flex-row sm:justify-between`}>
          <span>© {new Date().getFullYear()} {company.siteName} · {company.legalName}. {d.footer.rights}</span>
          <Link className="font-semibold hover:text-brand-blue" href={`/${lang}/oferta`}>{lang === "uz" ? "Ommaviy oferta" : "Публичная оферта"}</Link>
        </div>
      </div>
    </footer>
  );
}
