import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/db";
import { createSeed } from "@/lib/seed";
import { SITE_URL } from "@/lib/config";
import { ARTICLES } from "@/lib/articles";

export const dynamic = "force-dynamic";

/** Oddiy sahifalar matni oxirgi marta o'zgargan sana (har safar "hozir" deyilsa, Google bu sanaga ishonmay qo'yadi) */
const PAGES_UPDATED = new Date("2026-11-16");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Baza sekin javob bersa yoki xato bersa ham sitemap ochilsin (Google "vaqtinchalik xato" demasin)
  const products = await Promise.race([
    getProducts(),
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 8000)),
  ]).catch(() => createSeed().products);
  const pages = ["", "/catalog", "/calculator", "/guide", "/faq", "/about", "/wholesale", "/contact", "/oferta", "/videos"];
  const now = PAGES_UPDATED;
  const entries: MetadataRoute.Sitemap = [];
  for (const lang of ["uz", "ru"]) {
    for (const p of pages) entries.push({ url: `${SITE_URL}/${lang}${p}`, lastModified: now, priority: p === "" ? 1 : 0.7 });
    entries.push({ url: `${SITE_URL}/${lang}/blog`, lastModified: now, priority: 0.6 });
    for (const a of ARTICLES) entries.push({ url: `${SITE_URL}/${lang}/blog/${a.slug}`, lastModified: new Date(a.updated), priority: 0.8 });
    for (const pr of products) entries.push({ url: `${SITE_URL}/${lang}/product/${pr.slug}`, lastModified: new Date(pr.updatedAt), priority: 0.8 });
  }
  return entries;
}
