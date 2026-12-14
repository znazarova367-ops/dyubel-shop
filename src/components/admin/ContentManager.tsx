"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { MediaItem, MediaKind, Testimonial } from "@/lib/types";
import { ui } from "@/lib/ui";
import { PlusIcon, TrashIcon } from "../Icons";

const KINDS: { kind: MediaKind; title: string; hint: string; accept: string }[] = [
  { kind: "photo", title: "Kompaniya suratlari", hint: "Ombor, pachkalar, mashinaga yuklash. Bosh sahifada va “Biz haqimizda”da chiqadi.", accept: "image/png,image/jpeg,image/webp" },
  { kind: "certificate", title: "Sertifikatlar va hujjatlar", hint: "Rasm yoki PDF. “Biz haqimizda” sahifasida chiqadi.", accept: "image/png,image/jpeg,image/webp,application/pdf" },
  { kind: "partner", title: "Hamkorlar logotiplari", hint: "Faqat hamkor roziligi bilan qo‘shing.", accept: "image/png,image/jpeg,image/webp" },
];

async function api(url: string, method: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Xatolik");
  return json;
}

function MediaSection({ kind, title, hint, accept, items }: (typeof KINDS)[number] & { items: MediaItem[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || "Yuklanmadi");
        const base = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 80);
        await api("/api/admin/media", "POST", { kind, url: json.url, isPdf: json.isPdf, title: { uz: base, ru: base } });
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xatolik");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-extrabold">{title} <span className="text-muted">({items.length})</span></h2>
          <p className="text-sm text-muted">{hint}</p>
        </div>
        <label className={`${ui.btnBlue} cursor-pointer`}>
          <PlusIcon size={18} /> {busy ? "Yuklanmoqda…" : "Fayl qo‘shish"}
          <input type="file" accept={accept} multiple className="sr-only" disabled={busy} onChange={(e) => upload(e.target.files)} />
        </label>
      </div>
      {error && <p role="alert" className="mb-3 text-sm font-semibold text-brand-red-600">{error}</p>}
      {items.length === 0 ? (
        <p className="rounded-xl bg-brand-blue-50 p-6 text-center text-sm text-muted">Hali hech narsa yo‘q. Bo‘sh bo‘lsa, saytda bu bo‘lim ko‘rinmaydi.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((m) => (
            <MediaCard key={m.id} item={m} />
          ))}
        </ul>
      )}
    </section>
  );
}

function MediaCard({ item }: { item: MediaItem }) {
  const router = useRouter();
  const [uz, setUz] = useState(item.title.uz);
  const [ru, setRu] = useState(item.title.ru);
  const [saved, setSaved] = useState(true);

  async function save() {
    if (saved) return;
    await api(`/api/admin/media/${item.id}`, "PATCH", { title: { uz, ru } });
    setSaved(true);
  }
  async function remove() {
    if (!confirm("O‘chirilsinmi?")) return;
    await api(`/api/admin/media/${item.id}`, "DELETE");
    router.refresh();
  }

  return (
    <li className="flex flex-col gap-2 rounded-xl border border-line p-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-brand-blue-50">
        {item.isPdf ? (
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="absolute inset-0 flex items-center justify-center font-black text-brand-blue">PDF ↗</a>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.url} alt="" className="absolute inset-0 h-full w-full object-contain" />
        )}
      </div>
      <input aria-label="Nomi (uz)" placeholder="Nomi (uz)" className={`${ui.input} h-10 text-sm`} value={uz} onChange={(e) => { setUz(e.target.value); setSaved(false); }} onBlur={save} />
      <input aria-label="Nomi (ru)" placeholder="Nomi (ru)" className={`${ui.input} h-10 text-sm`} value={ru} onChange={(e) => { setRu(e.target.value); setSaved(false); }} onBlur={save} />
      <button type="button" onClick={remove} className="inline-flex items-center gap-1.5 self-end rounded-lg px-2 py-1 text-sm font-semibold text-brand-red-600 hover:bg-brand-red-50">
        <TrashIcon size={16} /> O‘chirish
      </button>
    </li>
  );
}

function Testimonials({ items }: { items: Testimonial[] }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", company: "", text: "" });
  const [error, setError] = useState("");

  async function add() {
    setError("");
    try {
      await api("/api/admin/testimonials", "POST", { ...form, published: true });
      setForm({ name: "", company: "", text: "" });
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xatolik");
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <h2 className="font-extrabold">Mijozlar fikri <span className="text-muted">({items.length})</span></h2>
      <p className="mb-4 text-sm text-muted">Faqat haqiqiy mijozlar fikrini, ularning roziligi bilan qo‘shing. Yashirilgan fikrlar saytda ko‘rinmaydi.</p>
      <div className="mb-5 grid gap-3 rounded-xl bg-brand-blue-50 p-4 sm:grid-cols-2">
        <input aria-label="Ism" placeholder="Ism *" className={ui.input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input aria-label="Kompaniya" placeholder="Kompaniya" className={ui.input} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
        <textarea aria-label="Fikr" placeholder="Fikr matni *" rows={3} className={`${ui.textarea} sm:col-span-2`} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} />
        {error && <p role="alert" className="text-sm font-semibold text-brand-red-600 sm:col-span-2">{error}</p>}
        <button type="button" onClick={add} className={`${ui.btnBlue} sm:col-span-2 sm:justify-self-start`}>
          <PlusIcon size={18} /> Qo‘shish
        </button>
      </div>
      <ul className="flex flex-col gap-3">
        {items.map((t) => (
          <li key={t.id} className={`flex flex-wrap items-start gap-4 rounded-xl border p-4 ${t.published ? "border-line" : "border-dashed border-line opacity-70"}`}>
            <div className="min-w-0 flex-1">
              <p className="font-bold">{t.name}{t.company ? <span className="font-normal text-muted"> · {t.company}</span> : null}</p>
              <p className="mt-1 text-sm">{t.text}</p>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={async () => {
                  await api(`/api/admin/testimonials/${t.id}`, "PATCH", { published: !t.published });
                  router.refresh();
                }}
                className={ui.btnGhost}
              >
                {t.published ? "Yashirish" : "Ko‘rsatish"}
              </button>
              <button
                type="button"
                aria-label="O‘chirish"
                onClick={async () => {
                  if (!confirm("O‘chirilsinmi?")) return;
                  await api(`/api/admin/testimonials/${t.id}`, "DELETE");
                  router.refresh();
                }}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-brand-red-50 hover:text-brand-red-600"
              >
                <TrashIcon size={18} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ContentManager({ media, testimonials }: { media: MediaItem[]; testimonials: Testimonial[] }) {
  return (
    <div className="flex flex-col gap-6">
      {KINDS.map((k) => (
        <MediaSection key={k.kind} {...k} items={media.filter((m) => m.kind === k.kind).sort((a, b) => a.sortOrder - b.sortOrder)} />
      ))}
      <Testimonials items={testimonials} />
    </div>
  );
}
