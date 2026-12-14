import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { FaqList } from "@/components/site/FaqList";
import { LeadForm } from "@/components/site/LeadForm";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: getDict(lang).faq.title, description: getDict(lang).faq.text, alternates: pageAlternates(lang, "/faq") } : {};
}

export default async function FaqPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = getDict(lang);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: d.faq.items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
  return (
    <div className={`${ui.container} py-10 sm:py-14`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mb-8 flex max-w-2xl flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{d.faq.title}</h1>
        <p className="text-muted">{d.faq.text}</p>
      </div>
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <FaqList items={d.faq.items} />
        <div className="self-start rounded-2xl bg-brand-blue-50 p-6 sm:p-8">
          <h2 className="mb-4 text-xl font-extrabold">{d.faq.ask}</h2>
          <LeadForm type="contact" lang={lang} fields={["message"]} labels={{ message: d.contact.message }} />
        </div>
      </div>
    </div>
  );
}
