"use client";

import { useState } from "react";
import type { Lang, Product } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { useCart } from "./CartProvider";
import { CartIcon, CheckIcon } from "../Icons";

export function toCartItem(p: Product) {
  return {
    productId: p.id,
    slug: p.slug,
    name: p.name,
    size: p.size,
    unit: p.unit,
    image: p.images[0] || "/images/placeholder.svg",
    price: p.price,
    wholesalePrice: p.wholesalePrice,
    wholesaleMinQty: p.wholesaleMinQty,
    packQty: p.packQty ?? null,
    piecePrice: p.piecePrice ?? null,
  };
}

/** Kartochkadagi kichik tugma: 1 dona qo'shadi */
export function AddToCartButton({ product, lang, className = "" }: { product: Product; lang: Lang; className?: string }) {
  const d = getDict(lang);
  const { add } = useCart();
  const [done, setDone] = useState(false);

  return (
    <button
      type="button"
      onClick={() => {
        add(toCartItem(product), 1);
        setDone(true);
        window.setTimeout(() => setDone(false), 1500);
      }}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold transition-colors ${
        done ? "bg-brand-blue text-white" : "bg-brand-red-600 text-white hover:bg-brand-red-700"
      } ${className}`}
      aria-live="polite"
    >
      {done ? <CheckIcon size={18} /> : <CartIcon size={18} />}
      {done ? d.common.added : d.common.addToCart}
    </button>
  );
}
