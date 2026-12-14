"use client";

import { useEffect, useState } from "react";
import { ui } from "@/lib/ui";
import { CheckIcon, CloseIcon } from "../Icons";
import { EMPTY_REVIEWS, type BankDetails, type CardDetails, type GoogleReviews } from "@/lib/types";

type Env = {
  siteUrl: string;
  botToken: boolean;
  groupChat: boolean;
  botUsername: string | null;
  webhookSecret: boolean;
  click: boolean;
  clickFiscal: boolean;
  payme: boolean;
  paymeTest: boolean;
  sms: boolean;
};

function Row({ ok, label, hint }: { ok: boolean; label: string; hint?: string }) {
  return (
    <li className="flex items-start gap-3 py-2.5">
      <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${ok ? "bg-brand-blue text-white" : "bg-brand-red-50 text-brand-red-600"}`}>
        {ok ? <CheckIcon size={14} /> : <CloseIcon size={14} />}
      </span>
      <span>
        <span className="font-semibold">{label}</span>
        <span className="ml-2 text-sm font-bold">{ok ? "ulangan" : "ulanmagan"}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
    </li>
  );
}

function Code({ children }: { children: string }) {
  return <code className="block whitespace-pre-wrap break-words rounded-lg bg-brand-blue-50 px-3 py-2 text-xs text-ink">{children}</code>;
}

export function SettingsPanel({
  env,
  installVideoUrl,
  bank: bank0,
  card: card0,
  reviews: reviews0,
}: {
  env: Env;
  installVideoUrl: string;
  bank: BankDetails;
  card: CardDetails;
  reviews?: GoogleReviews;
}) {
  const [rv, setRv] = useState({
    mapsUrl: reviews0?.mapsUrl ?? "",
    writeUrl: reviews0?.writeUrl ?? "",
    rating: reviews0?.rating ? String(reviews0.rating) : "",
    count: reviews0?.count ? String(reviews0.count) : "",
  });
  const [rvMsg, setRvMsg] = useState("");
  async function saveReviews() {
    setRvMsg("");
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviews: { ...EMPTY_REVIEWS, ...rv, rating: rv.rating || 0, count: rv.count || 0 } }),
    });
    const json = await res.json().catch(() => ({}));
    setRvMsg(res.ok ? "Saqlandi. Baho saytda chiqdi; buyurtma “Bajarildi” qilinganda mijozga sharh qoldirish taklifi boradi." : json.error || "Xatolik");
  }
  const [card, setCard] = useState<CardDetails>(card0);
  const [cardMsg, setCardMsg] = useState("");
  async function saveCard() {
    setCardMsg("");
    const res = await fetch("/api/admin/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ card }) });
    const json = await res.json().catch(() => ({}));
    setCardMsg(res.ok ? "Saqlandi. “Plastik karta” tanlagan mijozlarga karta raqami ko‘rsatiladi va ular chek yuklaydi." : json.error || "Xatolik");
  }
  const [bank, setBank] = useState<BankDetails>(bank0);
  const [smsPhone, setSmsPhone] = useState("");
  const [smsMsg, setSmsMsg] = useState("");
  async function testSms() {
    setSmsMsg("");
    const res = await fetch("/api/admin/sms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: smsPhone }) });
    const json = await res.json().catch(() => ({}));
    setSmsMsg(res.ok ? "SMS yuborildi. Telefoningizni tekshiring." : json.error || "Xatolik");
  }
  const [bankMsg, setBankMsg] = useState("");
  async function saveBank() {
    setBankMsg("");
    const res = await fetch("/api/admin/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bank }) });
    const json = await res.json().catch(() => ({}));
    setBankMsg(res.ok ? "Saqlandi. Pul o‘tkazish tanlagan mijozlar endi rekvizitlarni o‘zi ko‘radi." : json.error || "Xatolik");
  }
  const bankField = (key: keyof BankDetails, label: string, ph: string, numeric = false) => (
    <div>
      <label htmlFor={`bank-${key}`} className={ui.label}>{label}</label>
      <input id={`bank-${key}`} inputMode={numeric ? "numeric" : undefined} className={ui.input} placeholder={ph} value={bank[key]} onChange={(e) => setBank({ ...bank, [key]: e.target.value })} />
    </div>
  );
  const [hook, setHook] = useState<{ webhookUrl?: string; expectedUrl?: string; lastError?: string | null; username?: string | null } | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [video, setVideo] = useState(installVideoUrl);
  const [videoMsg, setVideoMsg] = useState("");

  useEffect(() => {
    if (!env.botToken) return;
    fetch("/api/admin/telegram").then((r) => r.json()).then(setHook).catch(() => setHook(null));
  }, [env.botToken]);

  async function tg(action: "setup" | "test") {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/telegram", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Xatolik");
      setMsg(action === "test" ? "Sinov xabari guruhga yuborildi." : "Bot ulandi. Endi mijozlar botda buyurtma bera oladi.");
      const info = await fetch("/api/admin/telegram").then((r) => r.json());
      setHook(info);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Xatolik");
    } finally {
      setBusy(false);
    }
  }

  async function saveVideo() {
    setVideoMsg("");
    const res = await fetch("/api/admin/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ installVideoUrl: video }) });
    const json = await res.json().catch(() => ({}));
    setVideoMsg(res.ok ? "Saqlandi. “O‘rnatish” sahifasida ko‘rinadi." : json.error || "Xatolik");
  }

  const hookOk = !!hook?.webhookUrl && hook.webhookUrl === hook.expectedUrl;
  const cardCls = "rounded-2xl border border-line bg-white p-5 sm:p-6";

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <section className={cardCls}>
        <h2 className="mb-2 font-extrabold">Telegram</h2>
        <ul className="divide-y divide-line">
          <Row ok={env.botToken} label="Bot tokeni" hint="TELEGRAM_BOT_TOKEN" />
          <Row ok={env.groupChat} label="Menejerlar guruhi" hint="TELEGRAM_CHAT_ID — yangi buyurtmalar shu yerga keladi" />
          <Row ok={!!env.botUsername} label={`Bot username${env.botUsername ? `: @${env.botUsername}` : ""}`} hint="TELEGRAM_BOT_USERNAME — mijoz “Telegramda kuzatish” tugmasi uchun" />
          <Row ok={env.webhookSecret} label="Webhook maxfiy kaliti" hint="TELEGRAM_WEBHOOK_SECRET — istalgan uzun tasodifiy satr" />
          <Row ok={hookOk} label="Botda buyurtma qabul qilish" hint={hook?.lastError ? `Oxirgi xato: ${hook.lastError}` : `Webhook: ${env.siteUrl}/api/telegram/webhook`} />
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" disabled={busy || !env.botToken} onClick={() => tg("setup")} className={ui.btnBlue}>Botni ulash</button>
          <button type="button" disabled={busy || !env.groupChat} onClick={() => tg("test")} className={ui.btnOutline}>Guruhga sinov xabari</button>
        </div>
        {msg && <p role="status" className="mt-3 text-sm font-semibold">{msg}</p>}
        <p className="mt-3 text-xs text-muted">“Botni ulash” sayt internetga https manzil bilan chiqqandan keyin ishlaydi.</p>
      </section>

      <section className={cardCls}>
        <h2 className="mb-2 font-extrabold">Onlayn to‘lov</h2>
        <ul className="divide-y divide-line">
          <Row ok={env.click} label="Click" hint="CLICK_SERVICE_ID, CLICK_MERCHANT_ID, CLICK_SECRET_KEY" />
          <Row ok={env.clickFiscal} label="Click soliq cheki (fiskalizatsiya)" hint="CLICK_MERCHANT_USER_ID + mahsulotlarda MXIK va qadoq kodlari + Sozlamalar’dagi STIR" />
          <Row ok={env.payme} label={`Payme${env.paymeTest ? " (test rejimi)" : ""}`} hint="PAYME_MERCHANT_ID, PAYME_KEY" />
        </ul>
        <p className="mb-2 mt-4 text-sm font-semibold">Click kabinetiga kiritiladigan manzillar:</p>
        <Code>{`Prepare:  ${env.siteUrl}/api/payments/click/prepare`}</Code>
        <div className="h-2" />
        <Code>{`Complete: ${env.siteUrl}/api/payments/click/complete`}</Code>
        <p className="mb-2 mt-4 text-sm font-semibold">Payme kabinetiga kiritiladigan manzil:</p>
        <Code>{`Endpoint: ${env.siteUrl}/api/payments/payme   (hisob maydoni: order_id)`}</Code>
        <p className="mt-3 text-xs text-muted">Ulanmagan usullar saytda ko‘rinmaydi. Kalitlarni Click va Payme bilan shartnoma tuzgach olasiz.</p>
      </section>

      <section className={cardCls}>
        <h2 className="mb-2 font-extrabold">Karta (kartaga o‘tkazma + chek)</h2>
        <p className="mb-4 text-sm text-muted">
          To‘ldirilsa, “Plastik karta” tanlagan mijoz buyurtmadan keyin shu karta raqamini ko‘radi, pul o‘tkazadi va chek rasmini yuklaydi.
          Chek Telegram guruhga “✅ Pul tushdi / ❌ Tushmadi” tugmalari bilan keladi. Bo‘sh qoldirilsa — karta orqali to‘lov olib ketishda (terminal) bo‘ladi.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="card-number" className={ui.label}>Karta raqami (16 raqam)</label>
            <input id="card-number" inputMode="numeric" className={ui.input} placeholder="8600 1234 5678 9012" value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} />
          </div>
          <div>
            <label htmlFor="card-holder" className={ui.label}>Karta egasi</label>
            <input id="card-holder" className={ui.input} placeholder="WOOL STONE OOO" value={card.holder} onChange={(e) => setCard({ ...card, holder: e.target.value })} />
          </div>
          <div>
            <label htmlFor="card-bank" className={ui.label}>Bank / turi (ixtiyoriy)</label>
            <input id="card-bank" className={ui.input} placeholder="Hamkorbank · Uzcard" value={card.bank} onChange={(e) => setCard({ ...card, bank: e.target.value })} />
          </div>
        </div>
        <button type="button" onClick={saveCard} className={`${ui.btnBlue} mt-4`}>Saqlash</button>
        {cardMsg && <p role="status" className="mt-3 text-sm font-semibold">{cardMsg}</p>}
      </section>

      <section className={cardCls}>
        <h2 className="mb-2 font-extrabold">Bank rekvizitlari (pul o‘tkazish)</h2>
        <p className="mb-4 text-sm text-muted">
          Mijoz “Pul o‘tkazish” ni tanlasa, buyurtmadan so‘ng shu rekvizitlar, summa va to‘lov maqsadi unga avtomatik ko‘rsatiladi. U hisobni chop etishi yoki PDF qilib saqlashi mumkin.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {bankField("company", "Kompaniya nomi", "OOO «Wool Stone»")}
          {bankField("inn", "STIR (INN)", "9 ta raqam", true)}
          {bankField("account", "Hisob raqami (h/r)", "20 ta raqam", true)}
          {bankField("mfo", "MFO", "5 ta raqam", true)}
          <div className="sm:col-span-2">{bankField("bankName", "Bank nomi", "masalan: Kapitalbank, Yakkasaroy filiali")}</div>
        </div>
        <button type="button" onClick={saveBank} className={`${ui.btnBlue} mt-4`}>Saqlash</button>
        {bankMsg && <p role="status" className="mt-3 text-sm font-semibold">{bankMsg}</p>}
      </section>

      <section className={cardCls}>
        <h2 className="mb-2 font-extrabold">SMS (Eskiz.uz)</h2>
        <ul className="divide-y divide-line">
          <Row ok={env.sms} label="SMS xabarnoma" hint="ESKIZ_EMAIL, ESKIZ_PASSWORD — “buyurtma tayyor” SMS'i uchun (ixtiyoriy)" />
        </ul>
        <div className="mt-4 flex flex-wrap items-end gap-2">
          <div className="min-w-48 flex-1">
            <label htmlFor="smsphone" className={ui.label}>Sinov uchun telefon</label>
            <input id="smsphone" inputMode="tel" className={ui.input} placeholder="+998 90 123 45 67" value={smsPhone} onChange={(e) => setSmsPhone(e.target.value)} />
          </div>
          <button type="button" disabled={!env.sms} onClick={testSms} className={ui.btnOutline}>Sinov SMS</button>
        </div>
        {smsMsg && <p role="status" className="mt-3 text-sm font-semibold">{smsMsg}</p>}
        <p className="mb-2 mt-5 text-sm font-semibold">Eskiz’da tasdiqlatiladigan shablonlar (nusxa olib yuboring):</p>
        <Code>{`Woolstone: buyurtma N%d tasdiqlandi. Summa: %w som. Tayyor bo'lganda xabar beramiz.`}</Code>
        <div className="h-2" />
        <Code>{`Woolstone: buyurtma N%d tayyor. Olib ketish: Toshkent, Bobur ko'chasi 72-74B. Du-Ju 09:00-17:00. Tel: +998771572727`}</Code>
        <div className="h-2" />
        <Code>{`Woolstone: buyurtma N%d bekor qilindi. Tel: +998771572727`}</Code>
        <div className="h-2" />
        <Code>{`Woolstone: заказ N%d подтверждён. Сумма: %w сум.`}</Code>
        <div className="h-2" />
        <Code>{`Woolstone: заказ N%d готов. Бабура 72-74Б, Пн-Пт 9-17. +998771572727`}</Code>
        <div className="h-2" />
        <Code>{`Woolstone: заказ N%d отменён. +998771572727`}</Code>
        <div className="h-2" />
        <Code>{`Woolstone: sinov xabari. SMS xabarnoma ishlayapti.`}</Code>
        <p className="mt-3 text-xs text-muted">%d — buyurtma raqami, %w — summa. SMS ulanmasa ham, Telegram orqali kuzatayotgan mijozlarga xabar boradi.</p>
      </section>

      <section className={cardCls}>
        <h2 className="mb-2 font-extrabold">Google sharhlari</h2>
        <p className="mb-3 text-sm text-muted">
          To‘ldirilsa: saytda Google’dagi baho (★) va “Sharh qoldirish” tugmasi chiqadi, buyurtma “Bajarildi” qilinganda esa mijozga
          Telegram orqali rahmat va sharh qoldirish havolasi boradi.
        </p>
        <ol className="mb-4 list-decimal space-y-1 pl-5 text-sm text-muted">
          <li><b className="text-ink">Sharh qoldirish havolasi:</b> business.google.com → ООО Wool Stone → “Мой профиль” → “Попросить оставить отзыв” → havolani nusxalang (g.page/r/…/review).</li>
          <li><b className="text-ink">Profil havolasi:</b> Google Xaritalar’da ООО Wool Stone → “Поделиться” → “Копировать ссылку” (maps.app.goo.gl/…).</li>
          <li><b className="text-ink">Baho va soni:</b> Google’da ko‘rinib turgani (masalan 5.0 va 3). Yangi sharh qo‘shilganda shu yerda yangilang.</li>
        </ol>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="rv-write" className={ui.label}>Sharh qoldirish havolasi</label>
            <input id="rv-write" className={ui.input} placeholder="https://g.page/r/…/review" value={rv.writeUrl} onChange={(e) => setRv({ ...rv, writeUrl: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="rv-maps" className={ui.label}>Google Xaritalar’dagi profil havolasi</label>
            <input id="rv-maps" className={ui.input} placeholder="https://maps.app.goo.gl/…" value={rv.mapsUrl} onChange={(e) => setRv({ ...rv, mapsUrl: e.target.value })} />
          </div>
          <div>
            <label htmlFor="rv-rating" className={ui.label}>O‘rtacha baho</label>
            <input id="rv-rating" inputMode="decimal" className={ui.input} placeholder="5.0" value={rv.rating} onChange={(e) => setRv({ ...rv, rating: e.target.value })} />
          </div>
          <div>
            <label htmlFor="rv-count" className={ui.label}>Sharhlar soni</label>
            <input id="rv-count" inputMode="numeric" className={ui.input} placeholder="3" value={rv.count} onChange={(e) => setRv({ ...rv, count: e.target.value })} />
          </div>
        </div>
        <button type="button" onClick={saveReviews} className={`${ui.btnBlue} mt-4`}>Saqlash</button>
        {rvMsg && <p role="status" className="mt-3 text-sm font-semibold">{rvMsg}</p>}
        <p className="mt-3 text-xs text-muted">
          Google qoidasi: o‘zingiz yoki xodimlar sharh yozmaydi; sharh uchun chegirma yoki sovg‘a berilmaydi; faqat mamnun mijozlarni tanlab so‘ralmaydi.
          Buzilsa, Google sharhlarni o‘chirishi yoki profilni cheklashi mumkin.
        </p>
      </section>

      <section className={cardCls}>
        <h2 className="mb-2 font-extrabold">O‘rnatish videosi</h2>
        <label htmlFor="video" className={ui.label}>YouTube havolasi</label>
        <input id="video" className={ui.input} placeholder="https://youtu.be/…" value={video} onChange={(e) => setVideo(e.target.value)} />
        <button type="button" onClick={saveVideo} className={`${ui.btnBlue} mt-3`}>Saqlash</button>
        {videoMsg && <p role="status" className="mt-3 text-sm font-semibold">{videoMsg}</p>}
      </section>
    </div>
  );
}
