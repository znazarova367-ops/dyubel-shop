/**
 * Server ishga tushganda (har bir yangilanishdan keyin) bir marta: sahifalarni IndexNow orqali Yandex va Bing'ga yuboradi.
 * Next.js bu faylni Edge uchun ham yig'adi — shuning uchun baza/fayl modullari faqat shu shart ichida,
 * alohida faylda yuklanadi (aks holda yig'ish "fs/pg topilmadi" xatosi bilan to'xtaydi).
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./instrumentation-node");
  }
}
