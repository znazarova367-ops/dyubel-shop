import type { DB, FiscalPart, Order } from "./types";

/**
 * Soliq chekining bitta qatori. Pul tiyinda (1 so'm = 100 tiyin).
 * Pachkada alohida tovarlar bo'lsa (dyubel + mix), har biri o'z qatori, o'z MXIK kodi bilan.
 */
export type ReceiptLine = {
  /** Chekdagi nomi (o'lchov birligisiz) */
  name: string;
  ikpu: string;
  packageCode: string;
  /** Nechta sotuv birligi (pachka) */
  packs: number;
  /** 1 pachkadagi dona soni (pachkasiz mahsulotda null) */
  perPack: number | null;
  /** Shu qatorning 1 pachkaga to'g'ri keladigan narxi, tiyin */
  packTiyin: number;
  /** Qator jami, tiyin (= packTiyin × packs) */
  totalTiyin: number;
};

/**
 * Buyurtma uchun chek qatorlari. Biror mahsulotda kod yetishmasa yoki summa mos kelmasa — null.
 * Pachka narxi qismlar o'rtasida "1 dona narxi" nisbatida bo'linadi (ulgurji narxda ham shu nisbat);
 * yaxlitlashdan qolgan tiyin oxirgi qismga qo'shiladi, shuning uchun qatorlar yig'indisi aynan buyurtma summasi.
 */
export function receiptLines(db: DB, order: Order): ReceiptLine[] | null {
  const out: ReceiptLine[] = [];
  for (const it of order.items) {
    const prod = db.products.find((p) => p.id === it.productId);
    if (!prod) return null;
    const parts: FiscalPart[] | null = prod.fiscalParts?.length
      ? prod.fiscalParts
      : prod.ikpu && prod.packageCode
        ? [{ name: it.name.ru || it.name.uz, ikpu: prod.ikpu, packageCode: prod.packageCode, piecePrice: 1 }]
        : null;
    if (!parts) return null;
    const packTiyin = Math.round(it.price * 100);
    const weight = parts.reduce((s, p) => s + p.piecePrice, 0);
    if (weight <= 0) return null;
    let left = packTiyin;
    parts.forEach((p, i) => {
      const share = i === parts.length - 1 ? left : Math.floor((packTiyin * p.piecePrice) / weight);
      left -= share;
      out.push({
        name: p.name,
        ikpu: p.ikpu,
        packageCode: p.packageCode,
        packs: it.qty,
        perPack: it.packQty ?? null,
        packTiyin: share,
        totalTiyin: share * it.qty,
      });
    });
  }
  const sum = out.reduce((s, l) => s + l.totalTiyin, 0);
  if (sum !== Math.round(order.total * 100)) return null;
  return out;
}

/** QQS foizi: VAT_PERCENT (masalan 12; QQS to'lamasangiz 0) */
export function vatPercent(): number {
  return Math.max(0, Number(process.env.VAT_PERCENT ?? "12") || 0);
}

/** Narx ichidagi QQS summasi (tiyin) */
export function vatOf(totalTiyin: number, percent: number): number {
  return percent > 0 ? Math.round((totalTiyin * percent) / (100 + percent)) : 0;
}
