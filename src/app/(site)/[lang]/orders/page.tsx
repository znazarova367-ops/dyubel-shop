import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/types";
import { od } from "@/lib/i18n-orders";
import { ui } from "@/lib/ui";
import { MyOrders } from "@/components/site/MyOrders";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: od(lang).title, robots: { index: false, follow: false }, alternates: pageAlternates(lang, "/orders") } : {};
}

export default async function OrdersPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const o = od(lang);
  return (
    <div className={`${ui.container} py-8 sm:py-12`}>
      <h1 className="text-3xl font-black tracking-[-0.035em] sm:text-4xl">{o.title}</h1>
      <p className="mb-6 mt-2 max-w-2xl text-muted">{o.text}</p>
      <MyOrders lang={lang} />
    </div>
  );
}
