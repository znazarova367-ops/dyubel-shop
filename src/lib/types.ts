export const LANGS = ["uz", "ru"] as const;
export type Lang = (typeof LANGS)[number];
export type L10n = { uz: string; ru: string };

export function isLang(v: string): v is Lang {
  return (LANGS as readonly string[]).includes(v);
}

export interface Category {
  id: string;
  name: L10n;
  description: L10n;
  image: string;
  sortOrder: number;
}

/** Chekdagi bitta qator: pachka ichidagi alohida tovar */
export interface FiscalPart {
  /** Chekdagi nomi, masalan "Дюбель ECONOM 8*135 мм" */
  name: string;
  /** MXIK (IKPU) kodi, 17 raqam */
  ikpu: string;
  /** Qadoq kodi (tasnif.soliq.uz) */
  packageCode: string;
  /** Shu qismning 1 dona narxi, so'm. Qismlar yig'indisi mahsulotning 1 dona narxiga teng */
  piecePrice: number;
}

export interface ProductSpec {
  label: L10n;
  value: L10n;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  categoryId: string;
  name: L10n;
  description: L10n;
  unit: L10n;
  /** Filtr uchun o'lcham, masalan "10×120" */
  size: string;
  /** Sotuv birligi (masalan, 1 pachka) narxi, so'm. Pachkali mahsulotda = piecePrice × packQty */
  price: number;
  /** 1 dona narxi, so'm (pachkada sotilsa) */
  piecePrice: number | null;
  /** 1 pachkadagi dona soni (masalan, 500). null — dona bilan sotiladi */
  packQty: number | null;
  /** Hajm chegirmasi: chegirmali sotuv birligi (pachka) narxi, so'm (ixtiyoriy) */
  wholesalePrice: number | null;
  /** Pachkali mahsulotda chegirmali 1 dona narxi */
  wholesalePiecePrice?: number | null;
  /** Ulgurji narx qaysi miqdordan boshlanadi */
  wholesaleMinQty: number | null;
  /** MXIK (IKPU) kodi — tasnif.soliq.uz. Payme/Click fiskal cheki uchun */
  ikpu?: string | null;
  /** Qadoq (o'lchov birligi) kodi — o'sha MXIK sahifasidan */
  packageCode?: string | null;
  /**
   * Pachka ichida alohida tovarlar bo'lsa (masalan, dyubel va mix) — chekda har biri alohida qator.
   * Bo'sh bo'lsa chekda bitta qator: mahsulot nomi + yuqoridagi MXIK va qadoq kodi.
   */
  fiscalParts?: FiscalPart[] | null;
  specs: ProductSpec[];
  images: string[];
  inStock: boolean;
  featured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export const ORDER_STATUSES = ["new", "confirmed", "shipping", "done", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/**
 * pickup — "Olib ketishda to'layman": buyurtma hozir to'lovsiz, mijoz omborda o'z telefonidan Click orqali to'laydi
 * (naqd pul qabul qilinmaydi). Click ulanmagan bo'lsa bu usul ko'rinmaydi.
 */
export const PAYMENT_METHODS = ["cash", "card", "transfer", "click", "payme", "pickup"] as const;
/** Onlayn to'lov usullari (Click, Payme) */
export const ONLINE_METHODS = ["click", "payme"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface OrderItem {
  productId: string;
  slug: string;
  sku: string;
  name: L10n;
  size: string;
  unit: L10n;
  price: number;
  qty: number;
  wholesale: boolean;
  packQty: number | null;
  lineTotal: number;
}

export interface Order {
  id: string;
  number: number;
  createdAt: string;
  status: OrderStatus;
  lang: Lang;
  payment: PaymentMethod;
  customer: {
    name: string;
    phone: string;
    carNumber: string;
    company: string;
    inn: string;
    comment: string;
  };
  items: OrderItem[];
  total: number;
  adminNote: string;
  /** Qayerdan kelgan: sayt yoki Telegram bot */
  source?: "site" | "telegram";
  /** Mijozning buyurtmani kuzatish/to'lash uchun maxfiy kaliti */
  token?: string;
  /** Onlayn to'lov holati */
  paymentStatus?: "unpaid" | "pending" | "review" | "paid" | "cancelled";
  /** Kartaga o'tkazma cheki (mijoz yuklagan) */
  receipt?: { file: string; type: string; at: string; status: "review" | "ok" | "rejected"; reminded?: number } | null;
  paidAt?: string | null;
  /** Mijoz Telegramda bog'langan bo'lsa — holat xabarlari shu chatga boradi */
  telegramChatId?: number | null;
  /** Mijozga yuborilgan xabarlar tarixi */
  notifications?: { at: string; status: OrderStatus; channel: "telegram" | "sms"; ok: boolean }[];
  /** Soliq cheki (fiskalizatsiya) holati */
  fiscal?: { provider: "click"; ok: boolean; note: string; at: string; qrUrl?: string; paymentId?: string; customerSent?: boolean } | null;
}

/** Payme / Click tranzaksiyalari */
export interface PaymentTx {
  id: string;
  provider: "payme" | "click";
  /** To'lov tizimidagi ID */
  extId: string;
  /** Click: to'lov hujjati raqami (click_paydoc_id) — chek yuborishda kerak */
  extDoc?: string;
  /** To'lov tizimidagi yaratilish vaqti (Payme "time") */
  extTime: number;
  orderId: string;
  amount: number;
  /** Payme holatlari: 1 yaratilgan, 2 bajarilgan, -1 / -2 bekor qilingan */
  state: number;
  createTime: number;
  performTime: number;
  cancelTime: number;
  reason: number | null;
}

export const LEAD_TYPES = ["dealer", "contact", "callback"] as const;
export type LeadType = (typeof LEAD_TYPES)[number];

export interface Lead {
  id: string;
  createdAt: string;
  type: LeadType;
  status: "new" | "done";
  lang: Lang;
  name: string;
  phone: string;
  company: string;
  city: string;
  message: string;
}

export const MEDIA_KINDS = ["photo", "certificate", "partner"] as const;
export type MediaKind = (typeof MEDIA_KINDS)[number];

/** Kompaniya suratlari, sertifikatlar, hamkor logotiplari */
export interface MediaItem {
  id: string;
  kind: MediaKind;
  title: L10n;
  url: string;
  /** Sertifikat PDF bo'lsa */
  isPdf: boolean;
  sortOrder: number;
  createdAt: string;
}

/** Mijozlar fikri — faqat haqiqiy mijozlar ruxsati bilan */
export interface Testimonial {
  id: string;
  name: string;
  company: string;
  text: string;
  published: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface Settings {
  /** O'rnatish videosi (YouTube havolasi) */
  installVideoUrl: string;
  /** Pul o'tkazish (perechisleniye) uchun bank rekvizitlari */
  bank: BankDetails;
  /** Kartaga o'tkazma uchun karta ma'lumotlari */
  card: CardDetails;
  /** Google Xaritalar'dagi baho va sharhlar havolalari */
  reviews: GoogleReviews;
}

export interface GoogleReviews {
  /** Google Xaritalar'dagi profil (sharhlarni o'qish) */
  mapsUrl: string;
  /** "Sharh qoldirish" havolasi (Business Profile → "Попросить отзыв") */
  writeUrl: string;
  /** O'rtacha baho, masalan 5 yoki 4.8 */
  rating: number;
  /** Sharhlar soni */
  count: number;
}

export const EMPTY_REVIEWS: GoogleReviews = { mapsUrl: "", writeUrl: "", rating: 0, count: 0 };

export interface CardDetails {
  number: string;
  holder: string;
  bank: string;
}

export const EMPTY_CARD: CardDetails = { number: "", holder: "", bank: "" };

export function cardReady(c: CardDetails | undefined): c is CardDetails {
  return !!c && /^\d{16}$/.test(c.number) && !!c.holder;
}

export function formatCard(n: string): string {
  return n.replace(/(\d{4})(?=\d)/g, "$1 ");
}

export interface BankDetails {
  company: string;
  inn: string;
  account: string;
  bankName: string;
  mfo: string;
}

export const EMPTY_BANK: BankDetails = { company: "", inn: "", account: "", bankName: "", mfo: "" };

export function bankReady(b: BankDetails | undefined): b is BankDetails {
  return !!b && !!b.company && !!b.inn && !!b.account && !!b.bankName && !!b.mfo;
}

export interface BotSession {
  step: string;
  lang: Lang;
  cart: { productId: string; qty: number }[];
  pendingProductId?: string;
  phone?: string;
  name?: string;
  carNumber?: string;
  payment?: PaymentMethod;
  company?: string;
  inn?: string;
  updatedAt: string;
}

export interface DB {
  categories: Category[];
  products: Product[];
  orders: Order[];
  leads: Lead[];
  media: MediaItem[];
  testimonials: Testimonial[];
  settings: Settings;
  payments: PaymentTx[];
  botSessions: Record<string, BotSession>;
  /** order — buyurtma raqami; clickPrepare — Click merchant_prepare_id (kichik tartib raqami, int32 ichida) */
  counters: { order: number; clickPrepare?: number };
}

/** Savatchada saqlanadigan mahsulot nusxasi (faqat ko'rsatish uchun; narx serverda qayta hisoblanadi) */
export interface CartItem {
  productId: string;
  slug: string;
  name: L10n;
  size: string;
  unit: L10n;
  image: string;
  price: number;
  wholesalePrice: number | null;
  wholesaleMinQty: number | null;
  packQty: number | null;
  piecePrice: number | null;
  qty: number;
}
