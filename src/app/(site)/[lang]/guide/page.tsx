import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicContent } from "@/lib/db";
import { isLang } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { youtubeEmbed } from "@/lib/video";
import { InstallDiagram } from "@/components/site/InstallDiagram";
import { CheckIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: getDict(lang).guide.title, description: getDict(lang).guide.text, alternates: pageAlternates(lang, "/guide") } : {};
}

export default async function GuidePage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = getDict(lang);
  const g = d.guide;
  const { settings } = await getPublicContent();
  const video = youtubeEmbed(settings.installVideoUrl);

  return (
    <div className={`${ui.container} py-10 sm:py-14`}>
      <div className="mb-10 flex max-w-2xl flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tight text-balance sm:text-4xl">{g.title}</h1>
        <p className="text-muted">{g.text}</p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="steps">
          <h2 id="steps" className="mb-5 text-xl font-extrabold">{g.stepsTitle}</h2>
          <ol className="flex flex-col gap-4">
            {g.steps.map((s, i) => (
              <li key={s.t} className="flex gap-4 rounded-[22px] shadow-[inset_0_0_0_1px_var(--color-line)] bg-white p-5">
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-black text-white ${
                    i === 4 ? "bg-brand-red-600" : "bg-brand-blue"
                  }`}
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-bold">{s.t}</h3>
                  <p className="mt-1 text-muted">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="flex flex-col gap-6 self-start">
          <section aria-labelledby="diagram" className="rounded-2xl bg-brand-blue-50 p-5">
            <h2 id="diagram" className="mb-3 text-lg font-extrabold">{g.diagramTitle}</h2>
            <InstallDiagram labels={{ wall: g.wall, insulation: g.insulation, glue: g.glue, anchor: g.anchor, cap: g.cap }} />
          </section>
          <section aria-labelledby="tools" className="rounded-[22px] shadow-[inset_0_0_0_1px_var(--color-line)] bg-white p-5">
            <h2 id="tools" className="mb-3 text-lg font-extrabold">{g.toolsTitle}</h2>
            <ul className="flex flex-col gap-2">
              {g.tools.map((tool) => (
                <li key={tool} className="flex items-center gap-2 font-semibold">
                  <CheckIcon size={18} className="text-brand-blue" /> {tool}
                </li>
              ))}
            </ul>
          </section>
          <Link href={`/${lang}/calculator`} className={ui.btnPrimary}>{d.product.calcLink}</Link>
        </div>
      </div>

      {video && (
        <section aria-labelledby="video" className="mt-12">
          <h2 id="video" className="mb-4 text-xl font-extrabold">{g.videoTitle}</h2>
          <div className="relative aspect-video w-full max-w-4xl overflow-hidden rounded-2xl bg-ink">
            <iframe
              src={video}
              title={g.videoTitle}
              className="absolute inset-0 h-full w-full"
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </section>
      )}
    </div>
  );
}
