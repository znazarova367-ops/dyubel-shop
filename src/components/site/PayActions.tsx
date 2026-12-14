"use client";

import { useEffect, useState } from "react";
import { ui } from "@/lib/ui";
import { rememberOrder } from "@/lib/myOrders";

/** Matndan nusxa olish tugmasi (rekvizit yonida) */
export function CopyButton({ value, label, done, light = false }: { value: string; label: string; done: string; light?: boolean }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value).then(() => {
          setOk(true);
          setTimeout(() => setOk(false), 1500);
        }).catch(() => {});
      }}
      className={`print:hidden shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold ${light ? "bg-white text-brand-blue hover:bg-white/90" : "border border-line text-brand-blue hover:bg-brand-blue-50"}`}
    >
      {ok ? done : label}
    </button>
  );
}

/** Hisobni chop etish (brauzerda “PDF sifatida saqlash” ham shu yerdan) */
export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={`${ui.btnPrimary} print:hidden h-14 text-base`}>
      {label}
    </button>
  );
}

/** Chek tekshiruvi: 10 daqiqalik orqaga sanash */
export function ReceiptTimer({ start, minutes, lang, phone }: { start: string; minutes: number; lang: "uz" | "ru"; phone: string }) {
  const end = new Date(start).getTime() + minutes * 60_000;
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, end - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [end]);
  const uz = lang === "uz";
  if (left === null) return <p className="text-sm text-muted">{uz ? `Menejer ${minutes} daqiqa ichida tekshiradi.` : `Менеджер проверит в течение ${minutes} минут.`}</p>;
  if (left <= 0)
    return (
      <p className="text-sm font-semibold text-ink">
        {uz ? `Biroz kechikyapmiz — menejerga eslatma yuborildi. Shoshilinch bo‘lsa: ${phone}` : `Немного задерживаемся — менеджеру отправлено напоминание. Срочно: ${phone}`}
      </p>
    );
  const m = Math.floor(left / 60_000);
  const s = Math.floor((left % 60_000) / 1000);
  const pct = Math.min(100, Math.max(0, 100 - (left / (minutes * 60_000)) * 100));
  return (
    <div className="mt-1 flex flex-col gap-2">
      <p className="text-sm text-muted">
        {uz ? "Menejer pul tushganini tekshiryapti. Javob ko‘pi bilan " : "Менеджер проверяет поступление. Ответ не позже чем через "}
        <b className="tabular-nums text-ink">{m}:{String(s).padStart(2, "0")}</b>
        {uz ? " ichida shu sahifada chiqadi." : " — на этой странице."}
      </p>
      <span className="h-1.5 w-full overflow-hidden rounded-full bg-white">
        <span className="block h-full rounded-full bg-brand-blue transition-[width] duration-1000" style={{ width: `${pct}%` }} />
      </span>
    </div>
  );
}

/** To'lovdan qaytgach: N ms dan keyin keyingi tekshiruvga o'tadi */
export function BackPoll({ href, ms = 3000 }: { href: string; ms?: number }) {
  useEffect(() => {
    const t = setTimeout(() => window.location.replace(href), ms);
    return () => clearTimeout(t);
  }, [href, ms]);
  return null;
}

/** Sahifani har N soniyada yangilaydi (buyurtma holati o'zgarsa mijoz darhol ko'radi) */
export function AutoRefresh({ seconds = 60 }: { seconds?: number }) {
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") window.location.reload();
    }, seconds * 1000);
    return () => clearInterval(t);
  }, [seconds]);
  return null;
}

/** Kartaga o'tkazma chekini yuklash */
export function ReceiptUpload({
  orderId,
  token,
  labels,
}: {
  orderId: string;
  token: string;
  labels: { pick: string; send: string; sending: string; done: string; error: string; hint: string };
}) {
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  async function submit() {
    if (!file) return;
    setState("sending");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("t", token);
    try {
      const res = await fetch(`/api/orders/${orderId}/receipt`, { method: "POST", body: fd });
      if (!res.ok) throw new Error();
      setState("done");
      setTimeout(() => window.location.reload(), 1200);
    } catch {
      setState("error");
    }
  }
  return (
    <div className="flex flex-col gap-3 print:hidden">
      <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-brand-blue/40 bg-brand-blue-50 px-4 py-6 text-center hover:border-brand-blue">
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,application/pdf"
          className="sr-only"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setState("idle");
          }}
        />
        <span className="text-[15px] font-extrabold text-brand-blue">{file ? file.name : labels.pick}</span>
        <span className="text-xs font-semibold text-muted">{labels.hint}</span>
      </label>
      <button type="button" disabled={!file || state === "sending" || state === "done"} onClick={submit} className={`${ui.btnPrimary} h-14 text-base`}>
        {state === "sending" ? labels.sending : labels.send}
      </button>
      {state === "done" && <p role="status" className="text-sm font-bold text-brand-blue">{labels.done}</p>}
      {state === "error" && <p role="alert" className="text-sm font-bold text-brand-red-600">{labels.error}</p>}
    </div>
  );
}

/** Havola orqali ochilgan buyurtmani ham "Mening buyurtmalarim"ga qo'shadi */
export function RememberOrder({ id, token, number }: { id: string; token: string; number: number }) {
  useEffect(() => {
    rememberOrder({ id, token, number });
  }, [id, token, number]);
  return null;
}
