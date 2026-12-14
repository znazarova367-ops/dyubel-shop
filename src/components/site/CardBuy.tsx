"use client";

import { useRouter } from "next/navigation";
import { useState, type MouseEvent } from "react";
import type { Lang, Product } from "@/lib/types";
import { gp } from "@/lib/i18n-gp";
import { useCart } from "./CartProvider";
import { toCartItem } from "./AddToCartButton";
import { CartIcon, MinusIcon, PlusIcon } from "../Icons";

function Bolt() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
    </svg>
  );
}

/** Savatchaga qo'shishda: tugmada to'lqin + savatcha tomon uchadigan nuqta */
export function addFx(e: MouseEvent<HTMLElement>) {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const btn = e.currentTarget;
  const r = btn.getBoundingClientRect();
  const rip = document.createElement("span");
  rip.className = "ws-ripple";
  const size = Math.max(r.width, r.height) / 2;
  rip.style.width = rip.style.height = `${size}px`;
  rip.style.left = `${(e.clientX || r.left + r.width / 2) - r.left - size / 2}px`;
  rip.style.top = `${(e.clientY || r.top + r.height / 2) - r.top - size / 2}px`;
  btn.appendChild(rip);
  setTimeout(() => rip.remove(), 650);
  const visible = (el: Element | null) => !!el && (el as HTMLElement).offsetParent !== null;
  const desk = document.querySelector("[data-cart-target]");
  const mob = document.querySelector("[data-cart-target-m]");
  const target = visible(mob) ? mob : visible(desk) ? desk : null;
  if (!target) return;
  const t = target.getBoundingClientRect();
  const dot = document.createElement("span");
  dot.className = "ws-fly";
  const sx = r.left + r.width / 2 - 9, sy = r.top + r.height / 2 - 9;
  dot.style.left = `${sx}px`;
  dot.style.top = `${sy}px`;
  document.body.appendChild(dot);
  const dx = t.left + t.width / 2 - 9 - sx, dy = t.top + t.height / 2 - 9 - sy;
  dot.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 120}px) scale(1.3)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.4)`, opacity: 0.2 },
    ],
    { duration: 750, easing: "cubic-bezier(.5,0,.6,1)" },
  ).onfinish = () => dot.remove();
}

/** Kartochkadagi xarid tugmalari: savatchaga / − N pachka + / tez buyurtma */
export function CardBuy({ product, lang }: { product: Product; lang: Lang }) {
  const g = gp(lang);
  const router = useRouter();
  const { items, add, setQty, remove, ready } = useCart();
  const inCart = ready ? items.find((i) => i.productId === product.id) : undefined;
  const unit = product.unit[lang] || g.pack;
  const [pop, setPop] = useState(false);
  const popNow = () => {
    setPop(false);
    requestAnimationFrame(() => setPop(true));
    setTimeout(() => setPop(false), 500);
  };

  return (
    <div className="flex gap-2">
      {inCart ? (
        <div className={`flex h-12 flex-1 items-center justify-between rounded-2xl bg-brand-blue-50 px-1.5 font-black text-brand-blue ${pop ? "ws-pop" : ""}`}>
          <button
            type="button"
            onClick={() => (inCart.qty <= 1 ? remove(product.id) : setQty(product.id, inCart.qty - 1))}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-[0_2px_6px_rgba(8,3,235,0.12)]"
            aria-label="−1"
          >
            <MinusIcon size={18} />
          </button>
          <span aria-live="polite" className="tabular-nums">
            {inCart.qty} {unit}
          </span>
          <button
            type="button"
            onClick={(e) => {
              setQty(product.id, inCart.qty + 1);
              popNow();
              addFx(e);
            }}
            className="relative overflow-hidden flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-[0_2px_6px_rgba(8,3,235,0.12)]"
            aria-label="+1"
          >
            <PlusIcon size={18} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={(e) => {
            addFx(e);
            popNow();
            add(toCartItem(product), 1);
          }}
          className="relative flex h-12 min-w-0 flex-1 items-center overflow-hidden justify-center gap-1.5 whitespace-nowrap rounded-2xl bg-brand-blue text-[13.5px] font-extrabold min-[360px]:gap-2 min-[360px]:text-[14.5px] text-white transition-colors hover:bg-brand-blue-700"
        >
          <CartIcon size={18} /> {g.add}
        </button>
      )}
      <button
        type="button"
        title={g.quick}
        aria-label={g.quick}
        onClick={(e) => {
          if (!inCart) {
            addFx(e);
            add(toCartItem(product), 1);
          }
          router.push(`/${lang}/cart`);
        }}
        className="ws-bolt flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-red-600 text-white shadow-[0_10px_20px_-10px_rgba(242,6,8,0.8)] transition-colors hover:bg-brand-red-700"
      >
        <Bolt />
      </button>
    </div>
  );
}
