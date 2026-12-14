import type { Lang, MediaItem, Testimonial } from "@/lib/types";

/** Kompaniya suratlari galereyasi */
export function PhotoGrid({ photos, lang }: { photos: MediaItem[]; lang: Lang }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
      {photos.map((p, i) => (
        <figure key={p.id} className={`relative overflow-hidden rounded-2xl bg-brand-blue-50 ${i === 0 && photos.length > 2 ? "col-span-2 row-span-2" : ""}`}>
          <div className="relative aspect-[4/3] h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt={p.title[lang] || ""} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          </div>
          {p.title[lang] && (
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent px-4 pb-3 pt-8 text-sm font-semibold text-white">
              {p.title[lang]}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

/** Hamkor logotiplari */
export function PartnerStrip({ partners, lang }: { partners: MediaItem[]; lang: Lang }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {partners.map((p) => (
        <li key={p.id} className="flex h-24 items-center justify-center rounded-[22px] shadow-[inset_0_0_0_1px_var(--color-line)] bg-white p-4" title={p.title[lang]}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.url} alt={p.title[lang] || ""} loading="lazy" className="max-h-full max-w-full object-contain" />
        </li>
      ))}
    </ul>
  );
}

/** Mijozlar fikri */
export function Reviews({ items }: { items: Testimonial[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((r) => (
        <li key={r.id} className="flex flex-col gap-4 rounded-[22px] shadow-[inset_0_0_0_1px_var(--color-line)] bg-white p-6">
          <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" className="text-brand-red-600">
            <path fill="currentColor" d="M9.5 6C6.5 6 4 8.5 4 11.5V18h6v-6H7c0-1.7 1.1-3 2.5-3V6Zm9 0c-3 0-5.5 2.5-5.5 5.5V18h6v-6h-3c0-1.7 1.1-3 2.5-3V6Z" />
          </svg>
          <p className="flex-1 leading-relaxed text-ink">{r.text}</p>
          <p className="border-t border-line pt-4">
            <span className="block font-bold">{r.name}</span>
            {r.company && <span className="text-sm text-muted">{r.company}</span>}
          </p>
        </li>
      ))}
    </ul>
  );
}

/** Sertifikatlar: rasm yoki PDF */
export function CertificateGrid({ items, lang, openLabel }: { items: MediaItem[]; lang: Lang; openLabel: string }) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((c) => (
        <li key={c.id}>
          <a
            href={c.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-full flex-col overflow-hidden rounded-[22px] shadow-[inset_0_0_0_1px_var(--color-line)] bg-white transition-shadow hover:shadow-[0_12px_32px_-12px_rgba(8,3,235,0.25)]"
          >
            <div className="relative flex aspect-[3/4] items-center justify-center bg-brand-blue-50">
              {c.isPdf ? (
                <span className="flex flex-col items-center gap-2 text-brand-blue">
                  <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                    <path d="M14 3v6h6" />
                  </svg>
                  <span className="text-sm font-black">PDF</span>
                </span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain p-3" />
              )}
            </div>
            <span className="flex flex-1 flex-col gap-1 p-4">
              <span className="font-bold leading-snug">{c.title[lang] || "—"}</span>
              <span className="text-sm font-semibold text-brand-blue group-hover:underline">{openLabel} →</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
