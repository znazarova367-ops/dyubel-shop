import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/types";
import { VIDEOS } from "@/lib/videos";
import { ui } from "@/lib/ui";
import { company } from "@/lib/config";
import { VideoReels } from "@/components/site/VideoReels";
import { ArrowRightIcon, TelegramIcon } from "@/components/Icons";

type Props = { params: Promise<{ lang: string }> };

const T = {
  uz: {
    title: "Woolstone TV",
    eyebrow: "Videolar va reklamalar",
    text: "Omborimizdan kadrlar, narxlar va mahsulot qanday ko‘rinishi — qisqa videolarda. Videoni bosing — ovoz bilan to‘liq ekranda ochiladi.",
    cta: "Katalogga o‘tish",
    tg: "Telegram’da yozish",
  },
  ru: {
    title: "Woolstone TV",
    eyebrow: "Видео и реклама",
    text: "Кадры с нашего склада, цены и как выглядит товар — в коротких видео. Нажмите на видео — оно откроется на весь экран со звуком.",
    cta: "Перейти в каталог",
    tg: "Написать в Telegram",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: T[lang].title, description: T[lang].text, alternates: pageAlternates(lang, "/videos") } : {};
}

export default async function VideosPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = T[lang];
  return (
    <div className={`${ui.container} py-8 sm:py-12`}>
      <div className="relative mb-8 overflow-hidden rounded-[28px] bg-[radial-gradient(55%_90%_at_90%_10%,rgba(120,110,255,0.85)_0%,transparent_60%),radial-gradient(40%_70%_at_10%_120%,rgba(242,6,8,0.55)_0%,transparent_60%),linear-gradient(135deg,#1a14ff_0%,#0803eb_45%,#04026e_100%)] px-6 py-10 text-white sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.16)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(90deg,transparent_30%,#000_100%)]" aria-hidden="true" />
        <span className="relative inline-flex h-8 items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 text-[12.5px] font-bold backdrop-blur">
          <span className="h-2 w-2 animate-pulse rounded-full bg-brand-red" /> {t.eyebrow}
        </span>
        <h1 className="relative mt-4 text-5xl font-black tracking-[-0.045em] sm:text-7xl">{t.title}</h1>
        <p className="relative mt-4 max-w-xl text-base font-medium leading-relaxed text-white/85 sm:text-lg">{t.text}</p>
        <div className="relative mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Link href={`/${lang}/catalog`} className={`${ui.btnPrimary} h-[52px] px-6`}>
            {t.cta} <ArrowRightIcon size={18} />
          </Link>
          <a href={company.telegramHref} target="_blank" rel="noopener noreferrer" className={`${ui.btnOutlineWhite} h-[52px] px-6`}>
            <TelegramIcon size={18} /> {t.tg}
          </a>
        </div>
      </div>
      <VideoReels videos={VIDEOS} lang={lang} />
    </div>
  );
}
