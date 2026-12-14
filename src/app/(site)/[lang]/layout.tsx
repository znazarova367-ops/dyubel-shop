import { pageAlternates } from "@/lib/seo";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../../globals.css";
import { montserrat } from "@/lib/fonts";
import { isLang, LANGS } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { company, SITE_URL, verificationCode, YANDEX_METRIKA_ID } from "@/lib/config";
import { CartProvider } from "@/components/site/CartProvider";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MobileNav } from "@/components/site/MobileNav";
import { Tracker } from "@/components/site/Tracker";
import { FloatingContact } from "@/components/site/FloatingContact";
import { ExternalAnalytics } from "@/components/site/ExternalAnalytics";
import { SiteIntro } from "@/components/site/SiteIntro";

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#0803EB",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const d = getDict(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: d.meta.title, template: `%s — ${company.siteName}` },
    applicationName: company.siteName,
    keywords: [company.siteName, "dyubel.shop", "Woolstone", "Wool Stone", "dyubel zont", "dyubel-zont", "дюбель зонтик", "дюбель для утеплителя", "Ташкент"],
    verification: {
      google: verificationCode(process.env.GOOGLE_SITE_VERIFICATION),
      yandex: verificationCode(process.env.YANDEX_VERIFICATION),
    },
    description: d.meta.description,
    alternates: pageAlternates(lang),
    openGraph: {
      type: "website",
      siteName: company.siteName,
      url: `/${lang}`,
      title: d.meta.title,
      description: d.meta.description,
      images: [{ url: `/images/og-${lang}.jpg`, width: 1200, height: 630, alt: "Woolstone — dyubel-zont" }],
      locale: lang === "uz" ? "uz_UZ" : "ru_RU",
    },
    twitter: { card: "summary_large_image", title: d.meta.title, description: d.meta.description, images: [`/images/og-${lang}.jpg`] },
  };
}

export default async function SiteLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();

  return (
    <html lang={lang} className={montserrat.variable} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col bg-[#f3f4f8] pb-[76px] font-sans lg:pb-0 print:bg-white print:pb-0">
        <SiteIntro />
        <script
          type="application/ld+json"
          // Google uchun kompaniya ma'lumotlari (nomi, manzili, telefoni)
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                // Google qidiruvidagi sayt nomi (masalan "Uzum Market" kabi)
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: company.siteName,
                alternateName: [new URL(SITE_URL).hostname, "Woolstone"],
                url: `${SITE_URL}/`,
              },
              {
              "@context": "https://schema.org",
              "@type": "HardwareStore",
              "@id": `${SITE_URL}/#business`,
              name: "Woolstone",
              alternateName: ["Wool Stone", company.siteName],
              description:
                lang === "ru"
                  ? "Дюбели-зонтики (тарельчатые дюбели) для утеплителя с металлическим гвоздём. Самовывоз в Ташкенте."
                  : "Issiqlik izolyatsiyasi uchun metall mixli dyubel-zontlar. Toshkentda olib ketish.",
              url: `${SITE_URL}/${lang}`,
              logo: `${SITE_URL}/images/logo.png`,
              image: `${SITE_URL}/images/dowel-stand.png`,
              telephone: company.phone.replace(/\s/g, ""),
              email: company.email,
              address: {
                "@type": "PostalAddress",
                streetAddress: "Bobur ko‘chasi, 72-74B",
                addressLocality: "Toshkent",
                addressRegion: "Yakkasaroy tumani",
                addressCountry: "UZ",
              },
              sameAs: [company.telegramHref, "https://www.instagram.com/woolstone_uz/"],
              hasMap: company.mapHref,
              areaServed: { "@type": "City", name: lang === "ru" ? "Ташкент" : "Toshkent" },
              currenciesAccepted: "UZS",
              paymentAccepted: "Click, Bank transfer",
              openingHoursSpecification: [
                {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                  opens: "09:00",
                  closes: "17:00",
                },
              ],
              },
            ]),
          }}
        />
        <CartProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-blue focus:px-4 focus:py-2 focus:text-white">
            {lang === "uz" ? "Asosiy mazmunga o‘tish" : "Перейти к содержимому"}
          </a>
          <Header lang={lang} />
          <main id="main" className="flex-1">{children}</main>
          <Footer lang={lang} />
          <MobileNav lang={lang} />
          <FloatingContact lang={lang} />
          <Tracker ymId={YANDEX_METRIKA_ID} />
          <ExternalAnalytics />
        </CartProvider>
      </body>
    </html>
  );
}
