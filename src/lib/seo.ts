import type { Lang } from "./types";

/**
 * Sahifaning asosiy manzili (canonical) va til variantlari (hreflang).
 * path — tilsiz qism: "" (bosh sahifa), "/catalog", "/product/dyubel-zont-8x155" …
 * Google'ga: "bu sahifaning asl manzili shu, ruscha/o'zbekcha nusxasi esa mana bu" deb aytadi.
 * Qidiruv parametrlari (?q=…) canonical'ga kirmaydi — ular bitta sahifa hisoblanadi.
 */
export function pageAlternates(lang: Lang, path = "") {
  return {
    canonical: `/${lang}${path}`,
    languages: { uz: `/uz${path}`, ru: `/ru${path}`, "x-default": `/uz${path}` },
  };
}
