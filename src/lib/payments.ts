import "server-only";
import type { Lang, Order } from "./types";
import { SITE_URL } from "./config";

/**
 * Onlayn to'lov: Click va Payme.
 * Kalitlar .env da bo'lmasa, bu usullar saytda ko'rinmaydi.
 *
 * Payme:  PAYME_MERCHANT_ID, PAYME_KEY   (kabinetda "Endpoint URL": SITE_URL/api/payments/payme, hisob maydoni: order_id)
 * Click:  CLICK_SERVICE_ID, CLICK_MERCHANT_ID, CLICK_SECRET_KEY
 *         (Prepare URL: SITE_URL/api/payments/click/prepare, Complete URL: SITE_URL/api/payments/click/complete)
 *         Soliq cheki (fiskalizatsiya): CLICK_MERCHANT_USER_ID — lib/clickFiscal.ts
 */
export function paymeEnabled(): boolean {
  return !!(process.env.PAYME_MERCHANT_ID && process.env.PAYME_KEY);
}

export function clickEnabled(): boolean {
  return !!(process.env.CLICK_SERVICE_ID && process.env.CLICK_MERCHANT_ID && process.env.CLICK_SECRET_KEY);
}

export function onlineMethods(): ("click" | "payme")[] {
  const list: ("click" | "payme")[] = [];
  if (clickEnabled()) list.push("click");
  if (paymeEnabled()) list.push("payme");
  return list;
}

export function payPageUrl(order: Order, lang: Lang): string {
  return `/${lang}/pay/${order.id}?t=${order.token}`;
}

export function paymeCheckoutUrl(order: Order, lang: Lang): string {
  const params = [
    `m=${process.env.PAYME_MERCHANT_ID}`,
    `ac.order_id=${order.number}`,
    `a=${order.total * 100}`,
    `l=${lang}`,
    `c=${SITE_URL}${payPageUrl(order, lang)}&back=1`,
  ].join(";");
  const test = process.env.PAYME_TEST === "1";
  return `https://${test ? "test.paycom.uz" : "checkout.paycom.uz"}/${Buffer.from(params).toString("base64")}`;
}

/** Android: Click ilovasini majburan ochadi (ilova bo'lmasa — oddiy havola) */
export function clickAppUrl(order: Order, lang: Lang): string {
  const web = clickCheckoutUrl(order, lang);
  const rest = web.replace(/^https:\/\//, "");
  return `intent://${rest}#Intent;scheme=https;package=air.com.ssdsoftwaresolutions.clickuz;S.browser_fallback_url=${encodeURIComponent(web)};end`;
}

export function clickCheckoutUrl(order: Order, lang: Lang): string {
  const q = new URLSearchParams({
    service_id: process.env.CLICK_SERVICE_ID || "",
    // Faqat raqam: "66079_998..." kabi login yozib qo'yilsa ham birinchi raqamni olamiz
    merchant_id: ((process.env.CLICK_MERCHANT_ID || "").match(/\d+/) || [""])[0],
    amount: String(order.total),
    transaction_param: String(order.number),
    return_url: `${SITE_URL}${payPageUrl(order, lang)}&back=1`,
  });
  return `https://my.click.uz/services/pay?${q.toString()}`;
}
