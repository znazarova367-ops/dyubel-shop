"use client";

import { addFx } from "./CardBuy";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { GoogleReviews, Lang, Product } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { gp } from "@/lib/i18n-gp";
import { formatNumber, formatPrice, t } from "@/lib/format";
import { isWholesale, unitPrice } from "@/lib/pricing";
import { ui } from "@/lib/ui";
import { company } from "@/lib/config";
import { useCart } from "./CartProvider";
import { toCartItem } from "./AddToCartButton";
import { QtyInput } from "./QtyInput";
import { Stars, hasRating, reviewCount } from "./GoogleRating";
import { BoxIcon, CardIcon, CartIcon, CheckIcon, PhoneIcon, PinIcon, TelegramIcon } from "../Icons";

export function BuyBox({ product: p, lang, reviews }: { product: Product; lang: Lang; reviews?: GoogleReviews }) {
  const d = getDict(lang);
  const g = gp(lang);
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const wholesale = isWholesale(p, qty);
  const price = unitPrice(p, qty);
  const pack = p.packQty ?? null;
  // Hozirgi miqdordagi 1 dona narxi (ulgurji chegirma qo'llansa — chegirmali dona narxi)
  const piece =
    pack != null && p.piecePrice != null
      ? wholesale
        ? p.wholesalePiecePrice ?? Math.round(price / pack)
        : p.piecePrice
      : null;

  const buyRef = useRef<HTMLDivElement>(null);
  const [barOn, setBarOn] = useState(false);

  // Telefonda asosiy tugma ekrandan chiqsa, pastda kichik "Savatchaga" paneli chiqadi
  useEffect(() => {
    const el = buyRef.current;
    if (!el || !p.inStock || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setBarOn(!e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [p.inStock]);
  useEffect(() => {
    const h = document.documentElement;
    if (barOn) h.dataset.buybar = "1";
    else delete h.dataset.buybar;
    return () => {
      delete h.dataset.buybar;
    };
  }, [barOn]);

  const addToCart = (e: React.MouseEvent<HTMLElement>) => {
    addFx(e);
    add(toCartItem(p), qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="flex flex-col gap-5 rounded-[26px] bg-white p-5 shadow-[0_1px_0_var(--color-line),0_24px_48px_-32px_rgba(18,17,43,0.35)] sm:p-6">
      {/* Narx: avval 1 dona, ostida pachka */}
      <div className="flex flex-col gap-3">
        {piece != null && pack != null ? (
          <>
            <div className="flex items-end justify-between gap-3">
              <p className="text-[40px] font-black leading-none tracking-[-0.045em] text-ink sm:text-[46px]">
                {formatNumber(piece)} <small className="text-base font-bold tracking-normal text-muted">{g.perPieceUnit}</small>
              </p>
              <span className="mb-1 shrink-0 rounded-full bg-brand-blue px-3 py-1.5 text-[12.5px] font-extrabold leading-none text-white shadow-[0_8px_18px_-8px_rgba(8,3,235,0.75)]">
                {g.pieceLabel}
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-[#eef0ff] to-[#f7f8ff] px-3.5 py-3 shadow-[inset_0_0_0_1px_rgba(8,3,235,0.08)]">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-blue shadow-[0_4px_10px_-4px_rgba(8,3,235,0.35)]" aria-hidden="true">
                <BoxIcon size={20} />
              </span>
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="text-[13px] font-bold text-muted">{t(g.packLine, { n: pack })}</span>
                <span className="whitespace-nowrap text-lg font-extrabold tabular-nums text-ink">{formatPrice(price, lang)}</span>
              </span>
            </div>
          </>
        ) : (
          <p className="text-3xl font-extrabold text-ink">
            {formatPrice(price, lang)}
            <span className="ml-1.5 text-base font-semibold text-muted">/ {p.unit[lang]}</span>
          </p>
        )}
        {p.wholesalePrice != null && p.wholesaleMinQty != null && (
          <p className={`inline-flex self-start rounded-lg px-3 py-1.5 text-sm font-semibold ${wholesale ? "bg-brand-blue text-white" : "bg-brand-blue-50 text-brand-blue"}`}>
            {wholesale
              ? d.product.wholesaleActive
              : t(d.product.wholesaleHint, { qty: p.wholesaleMinQty, unit: p.unit[lang], price: formatPrice(p.wholesalePrice, lang) })}
          </p>
        )}
      </div>

      {!p.inStock ? (
        <div className="flex flex-col gap-3">
          <p className="rounded-xl bg-[#f3f4f8] p-4 text-sm font-bold text-ink">{d.common.soldOutText}</p>
          <a href={company.phoneHref} className={ui.btnOutline}>
            <PhoneIcon size={18} /> {d.product.askManager}
          </a>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3 border-t border-line pt-5">
            <div>
              <label htmlFor="buy-qty" className={ui.label}>
                {d.common.qty}, {p.unit[lang]}
              </label>
              <QtyInput id="buy-qty" value={qty} onChange={setQty} labels={{ decrease: d.common.decrease, increase: d.common.increase, qty: d.common.qty }} />
            </div>
            <div className="ml-auto text-right">
              <span className="block text-sm font-semibold text-muted">
                {pack != null ? t(d.product.totalPieces, { n: formatNumber(pack * qty) }) : d.product.lineTotal}
              </span>
              <span className="whitespace-nowrap text-xl font-black tracking-[-0.03em] text-ink tabular-nums sm:text-2xl">{formatPrice(price * qty, lang)}</span>
            </div>
          </div>

          <div ref={buyRef} className="grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={addToCart} className={`relative overflow-hidden ${added ? `${ui.btnBlue} ws-pop` : ui.btnPrimary}`}>
              {added ? <CheckIcon size={18} /> : <CartIcon size={18} />}
              {added ? d.common.added : d.common.addToCart}
            </button>
            {added ? (
              <Link href={`/${lang}/cart`} className={ui.btnOutline}>{d.nav.cart} →</Link>
            ) : (
              <a href={company.phoneHref} className={ui.btnOutline}>
                <PhoneIcon size={18} /> {d.product.askManager}
              </a>
            )}
          </div>
        </>
      )}

      {/* Ishonch: olib ketish, to'lov, xabar */}
      <ul className="flex flex-col gap-3 border-t border-line pt-4 text-sm">
        <li className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-blue-50 text-brand-blue"><PinIcon size={17} /></span>
          <span className="pt-1 text-muted">{t(d.product.pickupNote, { address: company.address[lang] })}</span>
        </li>
        <li className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-blue-50 text-brand-blue"><CardIcon size={17} /></span>
          <span className="pt-1 text-muted">{g.payments}</span>
        </li>
        <li className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-blue-50 text-brand-blue"><TelegramIcon size={17} /></span>
          <span className="pt-1 text-muted">
            <b className="font-bold text-ink">{g.trust[3]?.t}</b> — {g.trust[3]?.d}
          </span>
        </li>
        {hasRating(reviews) && (
          <li>
            <a href={reviews.mapsUrl || reviews.writeUrl || "#"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#fff7e0] text-[13px] font-black text-ink">{reviews.rating.toFixed(1)}</span>
              <span className="flex flex-wrap items-center gap-x-2 text-muted">
                <Stars rating={reviews.rating} size={15} />
                <span>{g.grIn} · {reviewCount(reviews.count, lang)}</span>
              </span>
            </a>
          </li>
        )}
      </ul>

      {/* Telefonda pastdagi panel: narx va "Savatchaga" doim qo'l ostida */}
      {p.inStock && (
        <div
          aria-hidden={!barOn}
          className={`print:hidden fixed inset-x-0 z-30 px-3 transition-all duration-300 lg:hidden ${
            barOn ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
          }`}
          style={{ bottom: "calc(58px + max(env(safe-area-inset-bottom), 10px))" }}
        >
          <div className="mx-auto flex max-w-xl items-center gap-3 rounded-[20px] bg-white/95 p-2 pl-4 shadow-[0_-2px_0_rgba(18,17,43,0.04),0_18px_40px_-12px_rgba(18,17,43,0.45)] ring-1 ring-line backdrop-blur-xl">
            <div className="min-w-0 flex-1 leading-tight">
              {piece != null ? (
                <p className="text-lg font-black tracking-[-0.03em] text-ink">
                  {formatNumber(piece)} <small className="text-xs font-bold tracking-normal text-muted">{g.perPieceUnit} / {g.pieceLabel.replace(/^1\s*/, "")}</small>
                </p>
              ) : null}
              <p className="truncate text-xs font-bold text-muted">{t(g.buyBarPack, { p: formatPrice(price, lang) })}{qty > 1 ? ` × ${qty}` : ""}</p>
            </div>
            <button
              type="button"
              tabIndex={barOn ? 0 : -1}
              onClick={addToCart}
              className={`${added ? ui.btnBlue : ui.btnPrimary} h-12 shrink-0 px-5`}
            >
              {added ? <CheckIcon size={18} /> : <CartIcon size={18} />}
              {added ? d.common.added : d.common.addToCart}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
