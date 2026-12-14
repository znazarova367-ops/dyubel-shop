import type { Category, DB, Product } from "./types";

/**
 * Boshlang'ich ma'lumotlar: Woolstone dyubel-zontlari.
 * Faqat pachkada sotiladi: 1 pachka = 500 dona (dyubel + metall mix komplekt).
 * Narxlar admin panel orqali o'zgartiriladi.
 */
export function createSeed(): DB {
  const now = new Date().toISOString();

  const categories: Category[] = [
    {
      id: "dyubel-zont",
      name: { uz: "Dyubel-zontlar", ru: "Дюбели-зонтики" },
      description: {
        uz: "Issiqlik izolyatsiyasi plitalarini devorga mahkamlash uchun, metall mix bilan komplekt.",
        ru: "Для крепления теплоизоляционных плит к стене, в комплекте с металлическим гвоздём.",
      },
      image: "/images/dowel-stand.png",
      sortOrder: 1,
    },
  ];

  const PACK = 500;
  const sizes: { len: number; piece: number }[] = [
    { len: 135, piece: 890 },
    { len: 155, piece: 920 },
    { len: 185, piece: 1170 },
  ];

  const products: Product[] = sizes.map(({ len, piece }, i) => ({
    id: `dz-8-${len}`,
    slug: `dyubel-zont-8x${len}`,
    sku: `WS-DZ-8${len}`,
    categoryId: "dyubel-zont",
    name: { uz: `Dyubel-zont 8×${len} mm`, ru: `Дюбель-зонтик 8×${len} мм` },
    description: {
      uz: `Diametri 8 mm, uzunligi ${len} mm bo‘lgan dyubel-zont metall mix bilan komplekt. Tosh paxta va penoplast plitalarini beton va g‘isht devorga mahkamlash uchun. Keng teshikli qalpoq plitani katta yuza bilan bosib turadi, mix qoqilganda dyubel uchi devor ichida ochilib qotadi.\n\nFaqat pachkada sotiladi: 1 pachkada ${PACK} dona.`,
      ru: `Дюбель-зонтик диаметром 8 мм и длиной ${len} мм в комплекте с металлическим гвоздём. Для крепления плит минеральной ваты и пенопласта к бетонной и кирпичной стене. Широкая перфорированная шляпка прижимает плиту большой площадью, при забивании гвоздя распорная зона раскрывается внутри стены.\n\nПродаётся только пачками: в 1 пачке ${PACK} шт.`,
    },
    unit: { uz: "pachka", ru: "пачка" },
    size: `8×${len}`,
    price: piece * PACK,
    piecePrice: piece,
    packQty: PACK,
    wholesalePrice: null,
    wholesaleMinQty: null,
    specs: [
      { label: { uz: "Diametr", ru: "Диаметр" }, value: { uz: "8 mm", ru: "8 мм" } },
      { label: { uz: "Uzunlik", ru: "Длина" }, value: { uz: `${len} mm`, ru: `${len} мм` } },
      { label: { uz: "Izolyatsiya qalinligi", ru: "Толщина утеплителя" }, value: { uz: `${len - 60} mm gacha`, ru: `до ${len - 60} мм` } },
      { label: { uz: "Pachkada", ru: "В пачке" }, value: { uz: `${PACK} dona`, ru: `${PACK} шт` } },
      { label: { uz: "Komplekt", ru: "Комплект" }, value: { uz: "Dyubel + metall mix", ru: "Дюбель + металлический гвоздь" } },
      { label: { uz: "Rang", ru: "Цвет" }, value: { uz: "Oq", ru: "Белый" } },
    ],
    images: ["/images/dowel-stand.png", "/images/dowel-lying.png", "/images/dowel-detail.png"],
    inStock: true,
    featured: true,
    sortOrder: i + 1,
    createdAt: now,
    updatedAt: now,
  }));

  return {
    categories,
    products,
    orders: [],
    leads: [],
    media: [],
    testimonials: [],
    settings: { installVideoUrl: "", bank: { company: "", inn: "", account: "", bankName: "", mfo: "" }, card: { number: "", holder: "", bank: "" }, reviews: { mapsUrl: "", writeUrl: "", rating: 0, count: 0 } },
    payments: [],
    botSessions: {},
    counters: { order: 1000 },
  };
}
