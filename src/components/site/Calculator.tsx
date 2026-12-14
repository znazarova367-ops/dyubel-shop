"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Lang, Product } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { formatNumber, formatPrice } from "@/lib/format";
import { BUILDING_RATES, calculate, THICKNESSES, type Building } from "@/lib/calc";
import { ui } from "@/lib/ui";
import { useCart } from "./CartProvider";
import { toCartItem } from "./AddToCartButton";
import { CartIcon, CheckIcon } from "../Icons";

const stepCls = "mb-3 flex items-center gap-2.5 text-lg font-extrabold text-ink";

function Num({ n }: { n: number }) {
  return <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-blue text-sm font-black text-white">{n}</span>;
}

export function Calculator({ products, lang, compact = false }: { products: Product[]; lang: Lang; compact?: boolean }) {
  const d = getDict(lang);
  const c = d.calc;
  const { add } = useCart();
  const [areaRaw, setAreaRaw] = useState("200");
  const [thickness, setThickness] = useState<number>(50);
  const [building, setBuilding] = useState<Building>("mid");
  const [added, setAdded] = useState(false);

  const area = Math.max(0, Number(areaRaw.replace(",", ".")) || 0);
  const res = useMemo(() => calculate(products, area, thickness, building), [products, area, thickness, building]);

  const buildings: { v: Building; label: string; rate: string }[] = [
    { v: "low", label: c.low, rate: c.lowRate },
    { v: "mid", label: c.mid, rate: c.midRate },
    { v: "high", label: c.high, rate: c.highRate },
  ];

  return (
    <div className={`grid gap-6 ${compact ? "lg:grid-cols-[1.1fr_1fr]" : "lg:grid-cols-[1.2fr_1fr]"}`}>
      <div className="flex flex-col gap-7 rounded-[26px] bg-white p-5 shadow-[inset_0_0_0_1px_var(--color-line)] sm:p-8">
        <div>
          <label htmlFor="calc-area" className={stepCls}><Num n={1} />{c.area}</label>
          <div className="relative">
            <input
              id="calc-area"
              inputMode="decimal"
              value={areaRaw}
              onChange={(e) => {
                setAreaRaw(e.target.value.replace(/[^\d.,]/g, ""));
                setAdded(false);
              }}
              className={`${ui.input} h-16 rounded-2xl border-2 pr-16 !text-3xl !font-black tracking-tight focus:border-brand-blue`}
            />
            <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-xl font-extrabold text-muted">m²</span>
          </div>
        </div>

        <fieldset>
          <legend className={stepCls}><Num n={2} />{c.thickness}</legend>
          <div className="flex flex-wrap gap-2.5">
            {THICKNESSES.map((mm) => (
              <button
                key={mm}
                type="button"
                aria-pressed={thickness === mm}
                onClick={() => {
                  setThickness(mm);
                  setAdded(false);
                }}
                className={`h-14 min-w-[92px] rounded-2xl border-2 px-4 text-lg font-black transition-all ${
                  thickness === mm ? "border-brand-blue bg-brand-blue text-white shadow-[0_10px_20px_-10px_rgba(8,3,235,0.7)]" : "border-line bg-white text-ink hover:border-brand-blue"
                }`}
              >
                {mm} mm
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className={stepCls}><Num n={3} />{c.building}</legend>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {buildings.map((b) => (
              <label
                key={b.v}
                className="flex cursor-pointer flex-col gap-1 rounded-2xl border-2 border-line px-4 py-3.5 transition-colors hover:border-brand-blue has-[:checked]:border-brand-blue has-[:checked]:bg-brand-blue-50"
              >
                <span className="flex items-center gap-2.5 text-base font-extrabold">
                  <input
                    type="radio"
                    name="building"
                    checked={building === b.v}
                    onChange={() => {
                      setBuilding(b.v);
                      setAdded(false);
                    }}
                    className="h-5 w-5 accent-brand-blue"
                  />
                  {b.label}
                </span>
                <span className="pl-[30px] text-sm font-bold text-muted">{b.rate}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <p className="rounded-xl bg-[#f3f4f8] px-4 py-3 text-sm font-semibold text-muted">{c.rule}</p>
      </div>

      <div className="flex flex-col gap-4 rounded-[26px] bg-[radial-gradient(60%_80%_at_90%_0%,rgba(120,110,255,0.75)_0%,transparent_60%),linear-gradient(140deg,#1a14ff_0%,#0803eb_50%,#04026e_100%)] p-5 text-white shadow-[0_30px_60px_-30px_rgba(8,3,235,0.7)] sm:p-8" aria-live="polite">
        <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-white/85">{c.result}</p>
        {res ? (
          <>
            <div className="flex items-center gap-5 rounded-2xl bg-white/12 p-4 ring-1 ring-white/15 sm:p-5">
              <div className="relative h-24 w-14 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={res.product.images[0] || "/images/placeholder.svg"} alt="" className="absolute inset-0 h-full w-full object-contain" />
              </div>
              <div>
                <p className="text-base font-bold text-white/85">{c.size}</p>
                <p className="text-5xl font-black leading-none tracking-[-0.04em]">{res.product.size}</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/12 p-4 ring-1 ring-white/15 sm:p-5">
                <dt className="text-base font-bold text-white/85">{c.pieces}</dt>
                <dd className="mt-1 text-4xl font-black tabular-nums tracking-[-0.03em]">{formatNumber(res.pieces)}</dd>
              </div>
              <div className="rounded-2xl bg-white p-4 text-ink sm:p-5">
                <dt className="text-base font-bold text-muted">{c.packs}</dt>
                <dd className="mt-1 text-5xl font-black leading-none tabular-nums tracking-[-0.03em] text-brand-red-600">{formatNumber(res.packs)}</dd>
              </div>
            </dl>
            <div className="flex flex-wrap items-end justify-between gap-2 rounded-2xl bg-black/15 px-4 py-4 sm:px-5">
              <span className="text-base font-bold text-white/85">{c.total}</span>
              <span className="text-4xl font-black tabular-nums tracking-[-0.03em]">{formatPrice(res.total, lang)}</span>
            </div>
            <p className="text-sm font-medium leading-relaxed text-white/85">
              {area > 0 && `${formatNumber(area)} m² × ${BUILDING_RATES[building]} + 5% = ${formatNumber(res.pieces)} ${lang === "uz" ? "dona" : "шт"}. `}
              {c.reserve} {c.note}
            </p>
            {!res.product.inStock ? (
              <p className="mt-auto rounded-2xl bg-white/15 p-4 text-base font-bold">
                {res.product.size} — {d.common.soldOutText}
              </p>
            ) : (
            <div className="mt-auto flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  add(toCartItem(res.product), res.packs);
                  setAdded(true);
                }}
                className={`inline-flex h-16 w-full shrink-0 items-center sm:flex-1 justify-center gap-2.5 rounded-2xl px-4 text-base font-black sm:text-lg shadow-[0_14px_28px_-12px_rgba(242,6,8,0.8)] transition-colors ${
                  added ? "bg-white text-brand-blue" : "bg-brand-red-600 text-white hover:bg-brand-red-700"
                }`}
              >
                {added ? <CheckIcon size={22} /> : <CartIcon size={22} />}
                {added ? c.added : `${c.add}: ${res.packs} ${res.product.unit[lang]}`}
              </button>
              {added && (
                <Link href={`/${lang}/cart`} className={`${ui.btnOutlineWhite} h-16 w-full shrink-0 text-lg sm:flex-1`}>
                  {d.nav.cart} →
                </Link>
              )}
            </div>
            )}
          </>
        ) : (
          <p className="rounded-2xl bg-white/12 p-5 text-base font-bold">{area > 0 ? c.tooThick : c.area}</p>
        )}
      </div>
    </div>
  );
}
