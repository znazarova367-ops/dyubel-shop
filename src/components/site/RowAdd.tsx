"use client";

import { useState } from "react";
import type { Lang, Product } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { addFx } from "./CardBuy";
import { useCart } from "./CartProvider";
import { toCartItem } from "./AddToCartButton";
import { CheckIcon, PlusIcon } from "../Icons";

/** Telefondagi mahsulot qatori uchun: bir bosishda 1 pachka savatchaga */
export function RowAdd({ product: p, lang }: { product: Product; lang: Lang }) {
  const d = getDict(lang);
  const { add } = useCart();
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      aria-label={`${d.common.addToCart}: ${p.name[lang]}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        addFx(e);
        add(toCartItem(p), 1);
        setOk(true);
        window.setTimeout(() => setOk(false), 1600);
      }}
      className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[14px] text-white transition-all active:scale-95 ${
        ok ? "bg-[#16a34a] shadow-[0_10px_20px_-10px_rgba(22,163,74,0.9)]" : "bg-brand-blue shadow-[0_10px_20px_-10px_rgba(8,3,235,0.85)]"
      }`}
    >
      {ok ? <CheckIcon size={20} /> : <PlusIcon size={20} />}
    </button>
  );
}
