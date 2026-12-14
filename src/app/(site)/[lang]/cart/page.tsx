import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { CartView } from "@/components/site/CartView";
import { onlineMethods } from "@/lib/payments";
import { readDB } from "@/lib/db";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: getDict(lang).cart.title, robots: { index: false }, alternates: pageAlternates(lang, "/cart") } : {};
}

export default async function CartPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = getDict(lang);
  return (
    <div className={`${ui.container} py-10 sm:py-14`}>
      <h1 className="mb-8 text-3xl font-black tracking-tight sm:text-4xl">{d.cart.title}</h1>
      <CartView lang={lang} online={onlineMethods()} soldOut={(await readDB()).products.filter((p) => !p.inStock).map((p) => p.id)} />
    </div>
  );
}
