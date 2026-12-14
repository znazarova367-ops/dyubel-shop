import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readDB } from "@/lib/db";
import { gp } from "@/lib/i18n-gp";
import { bankReady, cardReady, formatCard, isLang } from "@/lib/types";
import { AutoRefresh, CopyButton, PrintButton, ReceiptUpload, RememberOrder } from "@/components/site/PayActions";
import { PAY_LABEL } from "@/lib/orders";
import { getDict } from "@/lib/i18n";
import { formatNumber, formatPrice, t } from "@/lib/format";
import { ui } from "@/lib/ui";
import { company } from "@/lib/config";
import { clickAppUrl, clickCheckoutUrl, onlineMethods, paymeCheckoutUrl } from "@/lib/payments";
import { headers } from "next/headers";
import { BackPoll, ReceiptTimer } from "@/components/site/PayActions";
import { RECEIPT_SLA_MIN, runReceiptReminders, workingNow } from "@/lib/orders";
import { qrSvg } from "@/lib/qr";
import { botStartLink } from "@/lib/bot-config";
import { CheckIcon, PinIcon, TelegramIcon } from "@/components/Icons";
import { clickReceiptUrl, isSoliqUrl } from "@/lib/clickFiscal";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string; id: string }>; searchParams: Promise<{ t?: string; back?: string }> };

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function PayPage({ params, searchParams }: Props) {
  const { lang, id } = await params;
  if (!isLang(lang)) notFound();
  const { t: token, back } = await searchParams;
  const android = /android/i.test((await headers()).get("user-agent") || "");
  const d = getDict(lang);
  const db = await readDB();
  const order = db.orders.find((o) => o.id === id && o.token === token);

  if (!order) {
    return (
      <div className={`${ui.container} py-20 text-center`}>
        <p className="text-lg font-bold">{d.pay.notFound}</p>
        <Link href={`/${lang}`} className={`${ui.btnPrimary} mt-6`}>{d.notFound.cta}</Link>
      </div>
    );
  }

  const methods = onlineMethods();
  const preferred = order.payment === "payme" ? ["payme", "click"] : ["click", "payme"];
  const buttons = preferred.filter((m) => methods.includes(m as "click" | "payme")) as ("click" | "payme")[];
  const paid = order.paymentStatus === "paid";
  const isOnline = order.payment === "click" || order.payment === "payme";
  // Olib ketishda to'lov: omborda mijoz o'z telefonidan Click orqali to'laydi
  const pickup = order.payment === "pickup";
  const clickable = isOnline || pickup;
  const backN = Math.max(0, Math.min(99, Number(back) || 0));
  const checking = clickable && !paid && backN > 0 && backN < 6;
  const failed = clickable && !paid && backN >= 6;
  const selfUrl = (n: number) => `/${lang}/pay/${order.id}?t=${order.token}&back=${n}`;
  const track = botStartLink(`o${order.number}_${order.token}`);
  const pcs = lang === "uz" ? "dona" : "шт";
  const transfer = order.payment === "transfer";
  const card = db.settings.card;
  const cardPay = order.payment === "card" && cardReady(card);
  const atPickup = order.payment === "cash" || (order.payment === "card" && !cardPay);
  const review = order.paymentStatus === "review";
  if (review) await runReceiptReminders().catch(() => {});

  // Soliq cheki: havola hali tayyor bo'lmasa Click'dan bir marta so'raymiz (sahifani 4 soniyadan ko'p ushlab turmaydi)
  let fiscalUrl = "";
  if (paid && order.fiscal?.ok) {
    fiscalUrl = order.fiscal.qrUrl && isSoliqUrl(order.fiscal.qrUrl)
      ? order.fiscal.qrUrl
      : await Promise.race([clickReceiptUrl(order.id).catch(() => ""), new Promise<string>((r) => setTimeout(() => r(""), 4000))]);
    if (!isSoliqUrl(fiscalUrl)) fiscalUrl = "";
  }
  const rejected = order.receipt?.status === "rejected" && !paid;
  const ready = order.status === "shipping";
  const handed = order.status === "done";
  const cancelled = order.status === "cancelled";
  const needsPay = !atPickup;
  const steps: { label: string; done: boolean }[] = pickup
    ? [
        { label: d.pay.stepAccepted, done: true },
        { label: d.pay.stepPreparing, done: ready || handed },
        { label: d.pay.stepReady, done: ready || handed },
        { label: d.pay.stepPaid, done: paid },
      ]
    : [
        { label: d.pay.stepAccepted, done: true },
        ...(needsPay ? [{ label: d.pay.stepPaid, done: paid }] : []),
        { label: d.pay.stepPreparing, done: ready || handed },
        { label: d.pay.stepReady, done: ready || handed },
      ];
  const bank = db.settings.bank;
  const purpose = t(d.pay.purposeText, { n: order.number });
  const cd = new Date(new Date(order.createdAt).getTime() + 5 * 3600_000); // Toshkent vaqti
  const date = `${String(cd.getUTCDate()).padStart(2, "0")}.${String(cd.getUTCMonth() + 1).padStart(2, "0")}.${cd.getUTCFullYear()}`;
  const reqRow = (label: string, value: string, copy = true) => (
    <div className="flex items-start justify-between gap-3 py-2.5">
      <span className="min-w-0">
        <span className="block text-xs font-semibold uppercase tracking-wide text-muted">{label}</span>
        <span className="block break-words font-bold tabular-nums">{value}</span>
      </span>
      {copy && <CopyButton value={value} label={d.pay.copy} done={d.pay.copied} />}
    </div>
  );

  return (
    // ym-hide-content: Yandex Vebvizor yozuvlarida buyurtma ma'lumotlari ko'rinmaydi
    <div data-clarity-mask="true" className={`${ui.container} ym-hide-content max-w-2xl py-10 sm:py-14`}>
      <h1 className="mb-1 text-3xl font-black tracking-tight">
        {transfer ? t(d.pay.invoiceTitle, { n: order.number }) : atPickup || pickup ? t(d.pay.orderTitle, { n: order.number }) : t(d.pay.title, { n: order.number })}
      </h1>
      <p className="mb-6 text-sm text-muted">{d.pay.invoiceDate}: {date}</p>

      {!cancelled && !ready && !handed && <AutoRefresh seconds={((order.payment === "click" || order.payment === "payme") && !paid) || review ? 12 : 60} />}
      {order.token && <RememberOrder id={order.id} token={order.token} number={order.number} />}
      {!cancelled && (
        <div className="print:hidden mb-5 flex flex-col gap-4">
          {handed ? (
            <div className="flex flex-col gap-3 rounded-2xl bg-brand-blue-50 p-5" role="status">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white"><CheckIcon size={20} /></span>
                <p className="text-lg font-extrabold">{d.pay.doneTitle}</p>
              </div>
              {db.settings.reviews?.writeUrl && (
                <>
                  <p className="text-sm font-semibold text-muted">{gp(lang).grDone}</p>
                  <a href={db.settings.reviews.writeUrl} target="_blank" rel="noopener noreferrer" className={`${ui.btnBlue} self-start`}>
                    ⭐ {gp(lang).grWrite}
                  </a>
                </>
              )}
            </div>
          ) : ready ? (
            <div className="flex flex-col gap-3 rounded-2xl bg-brand-blue p-5 text-white sm:p-6" role="status">
              <p className="flex items-center gap-3 text-xl font-black">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-brand-blue"><CheckIcon size={20} /></span>
                {d.pay.readyTitle}
              </p>
              <p className="font-semibold">{company.address[lang]} · {company.hours[lang]}</p>
              <p className="text-sm text-white/85">{d.pay.readyText} {d.pay.car}: <b className="text-white">{order.customer.carNumber}</b></p>
              {pickup && !paid && <p className="rounded-xl bg-white/15 p-3 text-sm font-bold text-white">{d.pay.pickupHere}</p>}
              <a href={company.mapHref} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 self-start rounded-xl bg-white px-5 font-bold text-brand-blue">
                <PinIcon size={18} /> {d.pay.route}
              </a>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-brand-red-600 bg-brand-red-50 p-5" role="status">
              <p className="text-lg font-black text-brand-red-600">⚠️ {d.pay.waitTitle}</p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {(order.payment === "click" || order.payment === "payme") && !paid
                  ? lang === "uz"
                    ? "Avval pastdagi tugma orqali to‘lovni qiling. Pul tushgach buyurtmangiz qabul qilinadi va tayyor bo‘lganda “Olib ketishingiz mumkin” xabarini yuboramiz."
                    : "Сначала оплатите заказ кнопкой ниже. После оплаты заказ будет принят, а когда он будет готов, мы пришлём сообщение «Можно забирать»."
                  : pickup && !paid
                    ? d.pay.pickupWait
                    : d.pay.waitText}
              </p>
            </div>
          )}
          {/* Telefonda 2 qator (uzun so'zlar bir-biriga kirib ketmasin), kompyuterda bitta qator */}
          <ol
            className="grid grid-cols-2 gap-x-2 gap-y-3 sm:[grid-template-columns:var(--steps)]"
            style={{ "--steps": `repeat(${steps.length}, minmax(0, 1fr))` } as CSSProperties}
          >
            {steps.map((s, i) => (
              <li key={s.label} className="flex flex-col gap-1.5">
                <span className={`h-1.5 rounded-full ${s.done ? "bg-brand-blue" : "bg-line"}`} />
                <span className={`text-xs font-bold ${s.done ? "text-brand-blue" : "text-muted"}`}>{i + 1}. {s.label}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="flex flex-col gap-5 rounded-[22px] shadow-[inset_0_0_0_1px_var(--color-line)] bg-white p-5 sm:p-6">
        <ul className="flex flex-col divide-y divide-line">
          {order.items.map((i) => (
            <li key={i.productId} className="flex items-center justify-between gap-4 py-3 first:pt-0">
              <span>
                <span className="block font-bold">{i.name[lang]}</span>
                <span className="text-sm text-muted">
                  {i.qty} {i.unit[lang]}
                  {i.packQty ? ` · ${formatNumber(i.packQty * i.qty)} ${pcs}` : ""}
                </span>
              </span>
              <span className="font-bold tabular-nums">{formatPrice(i.lineTotal, lang)}</span>
            </li>
          ))}
        </ul>
        <div className="flex items-end justify-between border-t border-line pt-4">
          <span className="text-muted">{d.pay.sum}</span>
          <span className="text-3xl font-black tabular-nums">{formatPrice(order.total, lang)}</span>
        </div>

        {order.status === "cancelled" ? (
          <p className="rounded-xl bg-brand-red-50 p-4 font-bold text-brand-red-600">{d.pay.cancelled}</p>
        ) : paid ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-4 rounded-2xl border-2 border-[#16a34a] bg-[#ecfdf3] p-5" role="status">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white ws-pop">
                <CheckIcon size={30} />
              </span>
              <div>
                <p className="text-lg font-black text-[#15803d]">{d.pay.paid}</p>
                {!ready && !handed && <p className="text-sm text-muted">{d.pay.paidText}</p>}
              </div>
            </div>
            {order.fiscal?.ok &&
              (fiscalUrl ? (
                <a href={fiscalUrl} target="_blank" rel="noopener noreferrer" className={`${ui.btnOutline} w-full justify-center`}>
                  🧾 {d.pay.fiscal} — {d.pay.fiscalOpen}
                </a>
              ) : (
                <p className="text-sm text-muted">🧾 {d.pay.fiscalWait}</p>
              ))}
          </div>
        ) : transfer ? (
          bankReady(bank) ? (
            <div className="flex flex-col gap-4">
              <div className="divide-y divide-line rounded-xl border-2 border-brand-blue px-4">
                {reqRow(d.pay.recipient, bank.company, false)}
                {reqRow(d.pay.inn, bank.inn)}
                {reqRow(d.pay.account, bank.account)}
                {reqRow(d.pay.bank, bank.bankName, false)}
                {reqRow(d.pay.mfo, bank.mfo)}
                {reqRow(d.pay.amount, String(order.total))}
                {reqRow(d.pay.purpose, purpose)}
              </div>
              {order.customer.company && (
                <p className="text-sm">
                  <span className="text-muted">{d.pay.payer}: </span>
                  <b>{order.customer.company}</b>
                  {order.customer.inn ? <span className="text-muted"> · {d.pay.inn} {order.customer.inn}</span> : null}
                </p>
              )}
              <p className="rounded-xl bg-brand-blue-50 p-4 text-sm font-semibold">{d.pay.transferNote}</p>
              <PrintButton label={d.pay.print} />
              {review ? (
                <div className="flex items-start gap-3 rounded-xl bg-brand-blue-50 p-4" role="status">
                  <span className="flex h-10 w-10 shrink-0 animate-pulse items-center justify-center rounded-full bg-brand-blue text-lg text-white">⏳</span>
                  <div>
                    <p className="font-bold">{lang === "uz" ? "To‘lov topshiriqnomangiz qabul qilindi" : "Платёжное поручение получено"}</p>
                    <p className="text-sm text-muted">
                      {lang === "uz"
                        ? "Pul hisobimizga tushishi bilan tasdiqlaymiz (banklararo o‘tkazma odatda shu kuni yoki keyingi ish kunida keladi). Tasdiqlangach shu sahifada “To‘lov qabul qilindi” chiqadi."
                        : "Подтвердим, как только деньги поступят на наш счёт (межбанковский перевод обычно приходит в тот же или следующий рабочий день). После этого здесь появится «Оплата получена»."}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3 rounded-xl border-2 border-dashed border-line p-4">
                  <p className="font-bold">{lang === "uz" ? "To‘lagandan keyin:" : "После оплаты:"}</p>
                  <p className="text-sm text-muted">
                    {lang === "uz"
                      ? "1) Bu hisob-fakturani PDF qilib saqlang (yuqoridagi tugma) va buxgalteringizga bering. 2) Buxgalter to‘lovni qilgach, to‘lov topshiriqnomasini (платёжка, PDF yoki rasm) shu yerga yuklang — menejer darhol ko‘radi."
                      : "1) Сохраните этот счёт в PDF (кнопка выше) и передайте бухгалтеру. 2) После оплаты загрузите сюда платёжное поручение (PDF или фото) — менеджер сразу увидит."}
                  </p>
                  {rejected && <p className="rounded-xl bg-brand-red-50 p-3 text-sm font-bold text-brand-red-600">{lang === "uz" ? "Oldingi topshiriqnoma bo‘yicha pul hali tushmagan. Tekshirib, qayta yuklang yoki qo‘ng‘iroq qiling." : "По прошлому поручению деньги пока не поступили. Проверьте и загрузите снова или позвоните."}</p>}
                  <ReceiptUpload
                    orderId={order.id}
                    token={order.token || ""}
                    labels={{
                      pick: lang === "uz" ? "To‘lov topshiriqnomasini tanlash (PDF yoki rasm)" : "Выбрать платёжное поручение (PDF или фото)",
                      send: d.pay.rcSend,
                      sending: d.pay.rcSending,
                      done: d.pay.rcDone,
                      error: d.pay.rcError,
                      hint: lang === "uz" ? "PDF, JPG yoki PNG, 8 MB gacha" : "PDF, JPG или PNG, до 8 МБ",
                    }}
                  />
                </div>
              )}
            </div>
          ) : (
            <p className="rounded-xl bg-brand-blue-50 p-4 font-semibold">{d.pay.noBank} {company.phone}</p>
          )
        ) : cardPay && cardReady(card) ? (
          review ? (
            <div className="flex items-start gap-3 rounded-xl bg-brand-blue-50 p-4" role="status">
              <span className="flex h-10 w-10 shrink-0 animate-pulse items-center justify-center rounded-full bg-brand-blue text-lg text-white">⏳</span>
              <div>
                <p className="font-bold">{d.pay.rcReview}</p>
                {workingNow() ? (
                  <ReceiptTimer
                    start={order.receipt?.at || new Date().toISOString()}
                    minutes={RECEIPT_SLA_MIN}
                    lang={lang}
                    phone={company.phone}
                  />
                ) : (
                  <p className="text-sm text-muted">
                    {lang === "uz"
                      ? `Hozir ish vaqtidan tashqari. Chekingizni ish vaqti boshlanishi bilan (${company.hours.uz}) birinchi bo‘lib tekshiramiz va shu sahifada natija chiqadi.`
                      : `Сейчас нерабочее время. Проверим ваш чек первым в начале рабочего дня (${company.hours.ru}) — результат появится на этой странице.`}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <p className="text-lg font-black">{d.pay.cardTitle}</p>
              {rejected && <p className="rounded-xl bg-brand-red-50 p-4 text-sm font-bold text-brand-red-600">{d.pay.rcRejected}</p>}
              <div className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(135deg,#1a14ff_0%,#0803eb_45%,#04026e_100%)] p-5 text-white">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-white/70">{d.pay.cardNumber}{card.bank ? ` · ${card.bank}` : ""}</p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="whitespace-nowrap text-[21px] font-black tracking-wide tabular-nums sm:text-[28px] sm:tracking-wider">{formatCard(card.number)}</p>
                  <CopyButton value={card.number} label={d.pay.copy} done={d.pay.copied} light />
                </div>
                <p className="mt-3 text-xs font-bold uppercase tracking-[0.12em] text-white/70">{d.pay.cardHolder}</p>
                <p className="font-bold">{card.holder}</p>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#f3f4f8] px-4 py-3">
                <span className="text-sm font-semibold text-muted">{d.pay.amount}</span>
                <span className="flex items-center gap-3">
                  <b className="tabular-nums">{formatPrice(order.total, lang)}</b>
                  <CopyButton value={String(order.total)} label={d.pay.copy} done={d.pay.copied} />
                </span>
              </div>
              <p className="text-sm font-semibold leading-relaxed text-muted">{t(d.pay.cardSteps, { sum: formatPrice(order.total, lang) })}</p>
              <ReceiptUpload
                orderId={order.id}
                token={order.token || ""}
                labels={{ pick: d.pay.rcPick, send: d.pay.rcSend, sending: d.pay.rcSending, done: d.pay.rcDone, error: d.pay.rcError, hint: d.pay.rcHint }}
              />
            </div>
          )
        ) : atPickup ? (
          <p className="rounded-xl bg-brand-blue-50 p-4 font-semibold">{t(d.pay.payAtPickup, { m: PAY_LABEL[order.payment][lang] })}</p>
        ) : buttons.length ? (
          <div className="flex flex-col gap-3">
            {checking && (
              <div className="flex items-center gap-4 rounded-2xl border-2 border-brand-blue bg-brand-blue-50 p-5" role="status">
                <span className="h-10 w-10 shrink-0 animate-spin rounded-full border-4 border-brand-blue border-t-transparent" aria-hidden="true" />
                <div>
                  <p className="text-lg font-black text-ink">{lang === "uz" ? "To‘lov tekshirilmoqda…" : "Проверяем оплату…"}</p>
                  <p className="text-sm text-muted">{lang === "uz" ? "Bir necha soniya kuting, sahifa o‘zi yangilanadi." : "Подождите несколько секунд, страница обновится сама."}</p>
                </div>
                <BackPoll href={selfUrl(backN + 1)} ms={3000} />
              </div>
            )}
            {failed && (
              <div className="flex items-center gap-4 rounded-2xl border-2 border-brand-red-600 bg-brand-red-50 p-5" role="alert">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-red-600 text-3xl font-black text-white ws-pop">✕</span>
                <div>
                  <p className="text-lg font-black text-brand-red-600">{lang === "uz" ? "To‘lov amalga oshmadi" : "Оплата не прошла"}</p>
                  <p className="text-sm font-semibold text-ink">{lang === "uz" ? "Pul yechilmadi. Pastdagi tugma orqali qaytadan urinib ko‘ring." : "Деньги не списаны. Попробуйте ещё раз кнопкой ниже."}</p>
                </div>
              </div>
            )}
            {!checking && !failed && !(pickup && ready) && (
              <p className="text-sm font-semibold text-muted">
                {pickup ? d.pay.pickupLater : `${d.pay.status}: ${d.pay.waiting}`}
              </p>
            )}
            {!checking && buttons.map((m) => {
              const url = m === "payme" ? paymeCheckoutUrl(order, lang) : clickCheckoutUrl(order, lang);
              const appUrl = m === "click" && android ? clickAppUrl(order, lang) : url;
              const name = m === "payme" ? "Payme" : "Click";
              const main = m === buttons[0];
              return (
                <div key={m} className="flex flex-col gap-3">
                  {/* Ilova orqali — login/parol kerak emas */}
                  <a href={appUrl} className={`${main ? ui.btnPrimary : ui.btnOutline} h-16 text-lg`}>
                    📱 {lang === "uz" ? `${name} ilovasi orqali to‘lash` : `Оплатить в приложении ${name}`}
                  </a>
                  {main && (
                    <p className="text-sm text-muted">
                      {lang === "uz"
                        ? `${name} ilovasi ochiladi, summa tayyor yozilgan bo‘ladi — faqat tasdiqlaysiz. To‘lovdan keyin shu sahifaga qaytsangiz, natija ✅ yoki ✕ bo‘lib chiqadi.`
                        : `Откроется приложение ${name} с готовой суммой — останется подтвердить. Вернитесь на эту страницу — увидите результат ✅ или ✕.`}
                    </p>
                  )}
                  {/* Sayt orqali */}
                  <a href={url} className={`${ui.btnOutline} h-12 text-sm`}>
                    🌐 {lang === "uz" ? `${name} sayti orqali to‘lash (karta bilan)` : `Оплатить на сайте ${name} (картой)`}
                  </a>
                  {/* Kompyuter: boshqa telefon bilan QR */}
                  {main && (
                    <details className="hidden rounded-2xl bg-brand-blue-50 p-4 pointer-fine:block">
                      <summary className="cursor-pointer text-sm font-bold text-ink">
                        {lang === "uz" ? "Kompyuterdasizmi? Telefon bilan QR orqali to‘lash" : "Вы за компьютером? Оплатить телефоном по QR"}
                      </summary>
                      <div className="mt-4 flex items-center gap-5">
                        <span className="shrink-0 overflow-hidden rounded-xl bg-white p-2" dangerouslySetInnerHTML={{ __html: qrSvg(url, { size: 170 }) }} />
                        <p className="text-sm text-muted">
                          {lang === "uz"
                            ? `Telefon kamerasini QR kodga qarating — ${name} ilovasi ochiladi, summa tayyor. To‘lovdan keyin bu sahifa o‘zi yangilanadi.`
                            : `Наведите камеру телефона на QR-код — откроется ${name} с готовой суммой. После оплаты страница обновится сама.`}
                        </p>
                      </div>
                    </details>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl bg-brand-blue-50 p-4 font-semibold">{d.pay.unavailable}</p>
        )}

        <p className="flex items-start gap-2 border-t border-line pt-4 text-sm text-muted">
          <PinIcon size={18} className="mt-0.5 shrink-0 text-brand-blue" />
          {company.address[lang]} · {company.hours[lang]}
        </p>
        {track && !order.telegramChatId && !handed && !cancelled && (
          <div className="print:hidden flex flex-col gap-2">
            <a href={track} target="_blank" rel="noopener noreferrer" className={ui.btnBlue}>
              <TelegramIcon size={18} /> {d.cart.track}
            </a>
            <p className="text-xs text-muted">{d.pay.trackHint}</p>
          </div>
        )}
      </div>
    </div>
  );
}
