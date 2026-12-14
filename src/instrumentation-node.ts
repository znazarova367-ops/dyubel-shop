/**
 * Faqat Node.js serverida (Edge'ga kirmaydi): server ishga tushgandan 1 daqiqa keyin
 * saytning barcha sahifalarini IndexNow orqali Yandex va Bing'ga yuboradi.
 */
import { pingIndexNow } from "./lib/indexnow";
import { ARTICLES } from "./lib/articles";
import { createSeed } from "./lib/seed";

if (process.env.NODE_ENV === "production") {
  setTimeout(async () => {
    try {
      // Bazaga murojaat qilmaymiz ("server-only" modullari bu yerda ishlamaydi): mahsulot manzillari doimiy.
      // Mahsulot admin panelda saqlanganda uning sahifalari alohida yuboriladi (api/admin/products).
      const products = createSeed().products;
      const pages = ["", "/catalog", "/calculator", "/guide", "/faq", "/about", "/wholesale", "/contact", "/videos", "/blog"];
      const paths = ["uz", "ru"].flatMap((l) => [
        ...pages.map((p) => `/${l}${p}`),
        ...ARTICLES.map((a) => `/${l}/blog/${a.slug}`),
        ...products.map((p) => `/${l}/product/${p.slug}`),
      ]);
      await pingIndexNow(paths);
    } catch {
      /* IndexNow ixtiyoriy — xato saytga ta'sir qilmasin */
    }
  }, 60_000);
}
