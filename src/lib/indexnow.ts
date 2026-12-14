import { SITE_URL } from "./config";

/**
 * IndexNow: sahifa qo'shilsa yoki o'zgarsa, Yandex va Bing'ga darhol xabar beradi
 * (Webmaster'da qo'lda "Переобход" qilish shart bo'lmaydi). Kalit fayli: public/${INDEXNOW_KEY}.txt
 */
export const INDEXNOW_KEY = "b3bdf73728e252218a7b83c5c409b062";

const ENDPOINTS = ["https://yandex.com/indexnow", "https://api.indexnow.org/indexnow"];

export async function pingIndexNow(paths: string[]): Promise<void> {
  let host = "";
  try {
    host = new URL(SITE_URL).host;
  } catch {
    return;
  }
  // Faqat haqiqiy domenda (lokal sinov va eski onrender manzilida emas)
  if (process.env.NODE_ENV !== "production" || !host.includes(".") || host.endsWith(".onrender.com")) return;
  const urlList = [...new Set(paths.map((p) => (p.startsWith("http") ? p : `${SITE_URL}${p}`)))].slice(0, 1000);
  if (!urlList.length) return;
  const body = JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`, urlList });
  await Promise.all(
    ENDPOINTS.map((u) =>
      fetch(u, { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body, signal: AbortSignal.timeout(10_000) })
        .then((r) => {
          if (!r.ok && r.status !== 202) console.warn("IndexNow", u, r.status);
        })
        .catch(() => undefined),
    ),
  );
}

/** Mahsulot o'zgarganda yuboriladigan sahifalar */
export function productPaths(slug: string): string[] {
  return ["uz", "ru"].flatMap((l) => [`/${l}/product/${slug}`, `/${l}/catalog`, `/${l}`]);
}
