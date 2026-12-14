import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProducts } from "@/lib/db";
import { isLang } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { Calculator } from "@/components/site/Calculator";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: getDict(lang).calc.title, description: getDict(lang).calc.text, alternates: pageAlternates(lang, "/calculator") } : {};
}

export default async function CalculatorPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = getDict(lang);
  const products = await getProducts();
  return (
    <div className={`${ui.container} py-10 sm:py-14`}>
      <div className="mb-8 flex max-w-2xl flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tight text-balance sm:text-4xl">{d.calc.title}</h1>
        <p className="text-muted">{d.calc.text}</p>
      </div>
      <Calculator products={products} lang={lang} />
      <p className="mt-8 text-sm text-muted">
        <Link href={`/${lang}/guide`} className="font-bold text-brand-blue hover:underline">{d.guide.title} →</Link>
        <span className="mx-3">·</span>
        <Link href={`/${lang}/faq`} className="font-bold text-brand-blue hover:underline">{d.faq.title} →</Link>
      </p>
    </div>
  );
}
