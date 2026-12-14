"use client";

import { rememberOrder } from "@/lib/myOrders";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { Lang, PaymentMethod } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { formatNumber, formatPrice, t } from "@/lib/format";
import { isWholesale, unitPrice } from "@/lib/pricing";
import { isValidPhoneInput } from "@/lib/validate";
import { company } from "@/lib/config";
import { ui } from "@/lib/ui";
import { useCart } from "./CartProvider";
import { QtyInput } from "./QtyInput";
import { CartIcon, CheckIcon, PinIcon, TelegramIcon, TrashIcon } from "../Icons";

export function CartView({ lang, online = [], soldOut: soldOutInit = [] }: { lang: Lang; online?: ("click" | "payme")[]; soldOut?: string[] }) {
  const d = getDict(lang);
  const { items, ready, total, setQty, remove, clear } = useCart();
  const [state, setState] = useState<"idle" | "sending" | "error" | "soldout">("idle");
  // "Mavjud" o'chirilgan mahsulotlar (server bergan ro'yxat; buyurtma paytida server rad etsa yangilanadi)
  const [soldOut, setSoldOut] = useState<string[]>(soldOutInit);
  const hasSoldOut = items.some((i) => soldOut.includes(i.productId));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [placed, setPlaced] = useState<{ number: number; payUrl: string | null; payKind: string | null; trackUrl: string | null } | null>(null);
  // Naqd va plastik karta olinmaydi. Asosiysi — "Olib ketishda to'layman" (omborda Click orqali), Click ulangan bo'lsa
  const [payment, setPayment] = useState<PaymentMethod>(online.includes("click") ? "pickup" : (online[0] ?? "transfer"));

  if (placed !== null) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-2xl bg-brand-blue-50 p-10 text-center" role="status">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-blue text-white">
          <CheckIcon size={32} />
        </span>
        <h2 className="text-2xl font-extrabold">{d.cart.successTitle}</h2>
        <p className="text-muted">{t(d.cart.successText, { n: placed.number })}</p>
        <p className="rounded-xl border-2 border-brand-red-600 bg-white px-4 py-3 text-sm font-bold text-brand-red-600">⚠️ {d.cart.successWait}</p>
        {placed.payKind === "pickup" && (
          <p className="rounded-xl bg-white px-4 py-3 text-left text-sm font-semibold text-ink">💳 {d.cart.successPickup}</p>
        )}
        <p className="flex items-start gap-2 text-sm font-semibold text-ink">
          <PinIcon size={18} className="mt-0.5 shrink-0 text-brand-blue" /> {company.address[lang]}
        </p>
        <div className="flex w-full flex-col gap-3 sm:w-auto">
          {placed.payUrl && (
            <a href={placed.payUrl} className={`${ui.btnPrimary} h-14 text-base`}>{placed.payKind === "transfer" ? d.cart.payDetails : placed.payKind === "card" ? d.cart.payCardNow : placed.payKind === "online" ? d.cart.payNow : placed.payKind === "pickup" ? d.cart.pickupPage : d.cart.orderStatus}</a>
          )}
          {placed.trackUrl && (
            <a href={placed.trackUrl} target="_blank" rel="noopener noreferrer" className={ui.btnBlue}>
              <TelegramIcon size={18} /> {d.cart.track}
            </a>
          )}
          {placed.trackUrl && <p className="text-xs text-muted">{d.cart.trackText}</p>}
          <Link href={`/${lang}/orders`} className={ui.btnOutline}>{lang === "uz" ? "Mening buyurtmalarim" : "Мои заказы"}</Link>
          <Link href={`/${lang}/catalog`} className={placed.payUrl ? ui.btnOutline : ui.btnPrimary}>{d.cart.continue}</Link>
        </div>
      </div>
    );
  }

  if (!ready) {
    return <div className="h-64 animate-pulse rounded-2xl bg-brand-blue-50" aria-hidden="true" />;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-2xl bg-brand-blue-50 p-10 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-brand-blue">
          <CartIcon size={30} />
        </span>
        <h2 className="text-2xl font-extrabold">{d.cart.empty}</h2>
        <p className="text-muted">{d.cart.emptyText}</p>
        <Link href={`/${lang}/catalog`} className={ui.btnPrimary}>{d.cart.emptyCta}</Link>
      </div>
    );
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (hasSoldOut) {
      setState("soldout");
      return;
    }
    const data = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    const errs: Record<string, string> = {};
    if (!data.name?.trim()) errs.name = d.common.required;
    if (!isValidPhoneInput(data.phone || "")) errs.phone = d.common.phoneInvalid;
    if (!data.carNumber?.trim()) errs.carNumber = d.common.required;
    if (payment === "transfer") {
      if (!data.company?.trim()) errs.company = d.common.required;
      if (!/^\d{9}$/.test((data.inn || "").replace(/\s/g, ""))) errs.inn = d.cart.innInvalid;
    }
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setState("sending");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          payment,
          lang,
          items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (json.error === "out_of_stock" && Array.isArray(json.productIds)) {
        setSoldOut((prev) => [...new Set([...prev, ...json.productIds])]);
        setState("soldout");
        return;
      }
      if (!res.ok || !json.ok) throw new Error("fail");
      clear();
      if (json.id && json.token) rememberOrder({ id: json.id, token: json.token, number: json.number });
      // To'lov usuli tanlangan bo'lsa — darhol to'lov oynasiga o'tamiz
      // Click/Payme: o'z to'lov sahifamiz — telefonda ilova tugmasi, kompyuterda QR
      if ((json.payKind === "online" || json.payKind === "card" || json.payKind === "transfer") && json.payUrl) {
        window.location.href = json.payUrl;
        return;
      }
      setPlaced({ number: json.number, payUrl: json.payUrl ?? null, payKind: json.payKind ?? null, trackUrl: json.trackUrl ?? null });
      window.scrollTo({ top: 0 });
    } catch {
      setState("error");
    }
  }

  const errCls = "mt-1 text-sm font-semibold text-brand-red-600";
  const payOptions: { v: PaymentMethod; label: string; hint?: string }[] = [
    ...(online.includes("click") ? [{ v: "pickup" as const, label: d.cart.payPickup, hint: d.cart.payPickupHint }] : []),
    ...(online.includes("click") ? [{ v: "click" as const, label: d.cart.payClick, hint: d.cart.payClickHint }] : []),
    ...(online.includes("payme") ? [{ v: "payme" as const, label: d.cart.payPayme, hint: d.cart.payClickHint }] : []),
    { v: "transfer", label: d.cart.payTransfer, hint: d.cart.payTransferHint },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
      <section aria-labelledby="cart-items" className="flex min-w-0 flex-col gap-5">
        <h2 id="cart-items" className="sr-only">{d.cart.title}</h2>
        <ul className="divide-y divide-line rounded-[22px] shadow-[inset_0_0_0_1px_var(--color-line)] bg-white">
          {items.map((i) => {
            const price = unitPrice(i, i.qty);
            const ws = isWholesale(i, i.qty);
            const pack = i.packQty ?? null;
            return (
              <li key={i.productId} className="flex gap-4 p-4 sm:p-5">
                <Link href={`/${lang}/product/${i.slug}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-brand-blue-50 sm:h-24 sm:w-24">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={i.image} alt="" className="absolute inset-0 h-full w-full object-contain p-2" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link href={`/${lang}/product/${i.slug}`} className="font-bold leading-snug hover:text-brand-blue">
                        {i.name[lang]}
                      </Link>
                      {soldOut.includes(i.productId) && (
                        <p className="text-sm font-extrabold text-brand-red-600">{d.common.soldOutCart}</p>
                      )}
                      <p className="text-sm text-muted">
                        {formatPrice(price, lang)} / {i.unit[lang]}
                        {pack != null && <> · {t(d.common.inPack, { n: pack })}</>}
                        {ws && <span className="ml-2 rounded bg-brand-blue px-1.5 py-0.5 text-[11px] font-bold text-white">{d.common.wholesale}</span>}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(i.productId)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-brand-red-50 hover:text-brand-red-600"
                      aria-label={`${d.cart.remove}: ${i.name[lang]}`}
                    >
                      <TrashIcon size={18} />
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <QtyInput
                        size="sm"
                        value={i.qty}
                        onChange={(v) => setQty(i.productId, v)}
                        labels={{ decrease: d.common.decrease, increase: d.common.increase, qty: `${d.common.qty}: ${i.name[lang]}` }}
                      />
                      <span className="text-sm font-semibold text-muted">
                        {i.unit[lang]}
                        {pack != null && <> = {t(d.common.pieces, { n: formatNumber(pack * i.qty) })}</>}
                      </span>
                    </div>
                    <span className="text-lg font-extrabold">{formatPrice(price * i.qty, lang)}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex items-start gap-4 rounded-2xl bg-brand-blue-50 p-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-blue">
            <PinIcon size={20} />
          </span>
          <div>
            <p className="font-bold">{d.cart.pickupTitle}</p>
            <p className="font-semibold text-ink">{company.address[lang]}</p>
            <p className="mt-1 text-sm text-muted">{d.cart.pickupText}</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="checkout" className="flex flex-col gap-5 self-start rounded-[22px] shadow-[inset_0_0_0_1px_var(--color-line)] bg-white p-5 sm:p-6 lg:sticky lg:top-32">
        <div className="flex items-end justify-between border-b border-line pb-4">
          <div>
            <p className="text-sm text-muted">{t(d.cart.items, { n: items.length })}</p>
            <p className="text-sm font-semibold">{d.cart.subtotal}</p>
          </div>
          <p className="text-2xl font-extrabold">{formatPrice(total, lang)}</p>
        </div>
        <h2 id="checkout" className="text-lg font-extrabold">{d.cart.checkoutTitle}</h2>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <div>
            <label htmlFor="c-name" className={ui.label}>{d.common.name} *</label>
            <input id="c-name" name="name" autoComplete="name" data-clarity-mask="true" className={`${ui.input} ym-disable-keys`} aria-invalid={!!errors.name} />
            {errors.name && <p className={errCls}>{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="c-phone" className={ui.label}>{d.common.phone} *</label>
            <input id="c-phone" name="phone" type="tel" autoComplete="tel" placeholder={d.common.phonePh} data-clarity-mask="true" className={`${ui.input} ym-disable-keys`} aria-invalid={!!errors.phone} />
            {errors.phone && <p className={errCls}>{errors.phone}</p>}
          </div>
          <div>
            <label htmlFor="c-car" className={ui.label}>{d.cart.carNumber} *</label>
            <input
              id="c-car"
              name="carNumber"
              autoCapitalize="characters"
              placeholder={d.cart.carNumberPh}
              data-clarity-mask="true" className={`${ui.input} uppercase ym-disable-keys`}
              aria-invalid={!!errors.carNumber}
              aria-describedby="c-car-hint"
            />
            {errors.carNumber ? <p className={errCls}>{errors.carNumber}</p> : <p id="c-car-hint" className="mt-1 text-xs text-muted">{d.cart.carNumberHint}</p>}
          </div>

          <fieldset>
            <legend className={ui.label}>{d.cart.payment}</legend>
            <div className="flex flex-col gap-2">
              {payOptions.map((o) => (
                <label key={o.v} className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-line px-3 py-3 text-sm font-semibold has-[:checked]:border-brand-blue has-[:checked]:bg-brand-blue-50">
                  <input type="radio" name="paymentChoice" checked={payment === o.v} onChange={() => setPayment(o.v)} className="shrink-0 accent-brand-blue" />
                  <span className="flex min-w-0 flex-col">
                    <span>{o.label}</span>
                    {o.hint && <span className="text-xs font-medium text-muted">{o.hint}</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>


          {payment === "pickup" && (
            <p className="rounded-xl bg-brand-blue-50 p-4 text-sm text-ink">{d.cart.pickupInfo}</p>
          )}

          {(payment === "click" || payment === "payme") && (
            <p className="rounded-xl bg-brand-blue-50 p-4 text-sm text-ink">{d.cart.onlineInfo}</p>
          )}

          {payment === "transfer" && (
            <div className="flex flex-col gap-4 rounded-xl bg-brand-blue-50 p-4">
              <p className="text-sm text-ink">{d.cart.transferInfo}</p>
              <div>
                <label htmlFor="c-company" className={ui.label}>{d.cart.company} *</label>
                <input id="c-company" name="company" autoComplete="organization" data-clarity-mask="true" className={`${ui.input} ym-disable-keys`} aria-invalid={!!errors.company} />
                {errors.company && <p className={errCls}>{errors.company}</p>}
              </div>
              <div>
                <label htmlFor="c-inn" className={ui.label}>{d.cart.inn} *</label>
                <input id="c-inn" name="inn" inputMode="numeric" maxLength={11} placeholder={d.cart.innPh} data-clarity-mask="true" className={`${ui.input} ym-disable-keys`} aria-invalid={!!errors.inn} />
                {errors.inn && <p className={errCls}>{errors.inn}</p>}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="c-comment" className={ui.label}>{d.cart.comment}</label>
            <textarea id="c-comment" name="comment" rows={3} placeholder={d.cart.commentPh} data-clarity-mask="true" className={`${ui.textarea} ym-disable-keys`} />
          </div>

          {state === "error" && <p role="alert" className={errCls}>{d.common.errorGeneric}</p>}
          {hasSoldOut && <p role="alert" className={errCls}>{d.common.soldOutBlock}</p>}

          <button type="submit" disabled={state === "sending" || hasSoldOut} className={`${ui.btnPrimary} h-14 text-base disabled:cursor-not-allowed disabled:opacity-50`}>
            {state === "sending"
              ? d.common.sending
              : payment === "click" || payment === "payme"
                ? `${lang === "uz" ? `${payment === "click" ? "Click" : "Payme"} orqali to‘lash` : `Оплатить через ${payment === "click" ? "Click" : "Payme"}`} · ${formatPrice(total, lang)}`
                : payment === "pickup"
                  ? d.cart.pickupBtn
                  : payment === "card"
                  ? `${lang === "uz" ? "To‘lovga o‘tish" : "Перейти к оплате"} · ${formatPrice(total, lang)} →`
                  : payment === "transfer"
                    ? `${lang === "uz" ? "Hisob-fakturani olish" : "Получить счёт на оплату"} →`
                    : d.cart.placeOrder}
          </button>
          <p className="text-xs text-muted">{d.cart.note}</p>
          <p className="text-xs text-muted">
            {lang === "uz" ? "Buyurtma berish orqali " : "Оформляя заказ, вы принимаете условия "}
            <Link href={`/${lang}/oferta`} className="font-semibold text-brand-blue underline">
              {lang === "uz" ? "ommaviy oferta" : "публичной оферты"}
            </Link>
            {lang === "uz" ? " shartlariga rozilik bildirasiz." : "."}
          </p>
        </form>
      </section>
    </div>
  );
}
