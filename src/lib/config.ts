/**
 * Kompaniya ma'lumotlari. [ ... ] ichidagilarni o'zingizniki bilan almashtiring.
 */
export const company = {
  name: "Woolstone",
  /** Google qidiruvida ko'rinadigan sayt (do'kon) nomi. Woolstone — mahsulot brendi */
  siteName: "Dyubel Market",
  legalName: "OOO «Wool Stone»",
  phone: "+998 77 157 27 27",
  phoneHref: "tel:+998771572727",
  email: "wool.uz@inbox.ru",
  telegram: "woolstone",
  telegramHref: "https://t.me/woolstone",
  address: {
    uz: "Toshkent sh., Yakkasaroy tumani, Bobur ko‘chasi, 72-74B",
    ru: "г. Ташкент, Яккасарайский р-н, ул. Бабура, 72-74Б",
  },
  /** Xaritada ochish (Yandex qidiruvi) */
  mapHref: "https://yandex.uz/maps/?text=" + encodeURIComponent("Ташкент, Яккасарайский район, улица Бабура, 72"),
  /** Aloqa sahifasidagi xarita (Yandex). Aniq nuqta uchun Yandex Xaritada "Поделиться → Виджет" havolasini qo'ying */
  mapEmbed: "https://yandex.uz/map-widget/v1/?text=" + encodeURIComponent("Ташкент, Яккасарайский район, улица Бабура, 72") + "&z=16",
  hours: {
    uz: "Du–Ju, 09:00–17:00",
    ru: "Пн–Пт, 09:00–17:00",
  },
};

/** Saytning asosiy manzili (domen). .env da NEXT_PUBLIC_SITE_URL bilan o'zgartiriladi */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://woolstone.uz").replace(/\/$/, "");

export const BRAND = {
  red: "#F20608",
  blue: "#0803EB",
};

/** Google/Yandex tasdiqlash kodi: to'liq <meta ... content="..."> tegi yoki faqat kod qo'yilsa ham ishlaydi */
export function verificationCode(raw: string | undefined): string | undefined {
  const v = (raw || "").trim();
  if (!v) return undefined;
  const m = v.match(/content=["']([^"']+)["']/i);
  return (m ? m[1] : v).trim() || undefined;
}

/**
 * Yandex Metrika hisoblagichi (Vebvizor — mijozlar harakatining videosi, bosishlar xaritasi).
 * Raqam maxfiy emas (sahifa kodida baribir ko'rinadi). Render → Environment'dagi YANDEX_METRIKA_ID ustun turadi.
 */
export const YANDEX_METRIKA_ID = (process.env.YANDEX_METRIKA_ID || "113872399").replace(/\D/g, "");

/** Microsoft Clarity (mijozlar harakatining videosi, issiqlik xaritalari). Render'dagi CLARITY_ID ustun turadi */
export const CLARITY_ID = (process.env.CLARITY_ID || "zef3s4mmyy").replace(/[^a-z0-9]/gi, "");
