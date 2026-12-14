import type { LeadType, OrderStatus, PaymentMethod } from "@/lib/types";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: "Yangi",
  confirmed: "Tasdiqlangan",
  shipping: "Tayyor, olib ketishni kutmoqda",
  done: "Bajarildi",
  cancelled: "Bekor qilingan",
};

export const STATUS_STYLE: Record<OrderStatus, string> = {
  new: "bg-brand-red-600 text-white",
  confirmed: "bg-brand-blue text-white",
  shipping: "bg-brand-blue-100 text-brand-blue",
  done: "bg-brand-blue-50 text-ink",
  cancelled: "bg-gray-100 text-muted line-through",
};

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  cash: "Naqd",
  card: "Plastik karta",
  transfer: "Pul o‘tkazish (perechisleniye)",
  click: "Click (onlayn)",
  payme: "Payme (onlayn)",
  pickup: "Olib ketishda (Click)",
};

export const LEAD_LABEL: Record<LeadType, string> = {
  dealer: "Dilerlik",
  contact: "Xabar",
  callback: "Qo‘ng‘iroq",
};
