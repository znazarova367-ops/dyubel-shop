import type { Product } from "./types";
import { unitPrice } from "./pricing";

export const BUILDING_RATES = { low: 5, mid: 6, high: 8 } as const;
export type Building = keyof typeof BUILDING_RATES;
export const THICKNESSES = [50, 60, 70, 80, 90, 100, 120] as const;

/** Yelim (~10 mm) + devorga kirish (~50 mm) */
export const EXTRA_MM = 60;
export const RESERVE = 0.05;

/** "8×135" → 135 */
export function lengthOf(p: Product): number {
  const m = /(\d+)\s*[×x*]\s*(\d+)/i.exec(p.size);
  return m ? Number(m[2]) : 0;
}

/** Izolyatsiya qalinligi uchun eng qisqa mos dyubel */
export function recommend(products: Product[], thickness: number): Product | null {
  const fit = products
    .filter((p) => p.packQty && lengthOf(p) > 0 && lengthOf(p) - EXTRA_MM >= thickness)
    .sort((a, b) => lengthOf(a) - lengthOf(b));
  return fit[0] ?? null;
}

export type CalcResult = {
  product: Product;
  pieces: number;
  packs: number;
  unitPrice: number;
  total: number;
} | null;

export function calculate(products: Product[], area: number, thickness: number, building: Building): CalcResult {
  const product = recommend(products, thickness);
  if (!product || !product.packQty || !(area > 0)) return null;
  const pieces = Math.ceil(area * BUILDING_RATES[building] * (1 + RESERVE));
  const packs = Math.max(1, Math.ceil(pieces / product.packQty));
  const price = unitPrice(product, packs);
  return { product, pieces, packs, unitPrice: price, total: price * packs };
}
