import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/types";
import { gp } from "@/lib/i18n-gp";
import { ARTICLES } from "@/lib/articles";
import { ui } from "@/lib/ui";
import { ArrowRightIcon } from "@/components/Icons";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const g = gp(lang);
  return { title: g.blogTitle, description: g.blogText, alternates: pageAlternates(lang, "/blog") };
}

export default async function BlogPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const g = gp(lang);
  return (
    <div className={`${ui.container} py-10 sm:py-14`}>
      <div className="mb-8 flex max-w-2xl flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{g.blogTitle}</h1>
        <p className="text-muted">{g.blogText}</p>
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {ARTICLES.map((a) => {
          const x = a.text[lang];
          return (
            <li key={a.slug}>
              <Link
                href={`/${lang}/blog/${a.slug}`}
                className="group flex h-full flex-col gap-3 rounded-[22px] bg-white p-6 shadow-[inset_0_0_0_1px_var(--color-line)] transition-shadow hover:shadow-[inset_0_0_0_2px_var(--color-brand-blue)]"
              >
                <h2 className="text-xl font-black tracking-[-0.03em]">{x.h1}</h2>
                <p className="text-muted">{x.teaser}</p>
                <span className="mt-auto inline-flex items-center gap-2 font-extrabold text-brand-blue">
                  {g.blogRead} <ArrowRightIcon size={18} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
