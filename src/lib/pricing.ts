type Priced = {
  price: number;
  wholesalePrice: number | null;
  wholesaleMinQty: number | null;
};

export function isWholesale(p: Priced, qty: number): boolean {
  return (
    p.wholesalePrice != null &&
    p.wholesalePrice > 0 &&
    p.wholesaleMinQty != null &&
    p.wholesaleMinQty > 0 &&
    qty >= p.wholesaleMinQty
  );
}

export function unitPrice(p: Priced, qty: number): number {
  return isWholesale(p, qty) ? (p.wholesalePrice as number) : p.price;
}

export function lineTotal(p: Priced, qty: number): number {
  return unitPrice(p, qty) * qty;
}
