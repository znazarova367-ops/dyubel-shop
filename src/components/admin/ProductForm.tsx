"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Category, Product, ProductSpec } from "@/lib/types";
import { formatNumber, slugify } from "@/lib/format";
import { ui } from "@/lib/ui";
import { ArrowLeftIcon, ArrowRightIcon, PlusIcon, TrashIcon } from "../Icons";

type FormState = {
  nameUz: string;
  nameRu: string;
  slug: string;
  sku: string;
  categoryId: string;
  size: string;
  price: string;
  piecePrice: string;
  packQty: string;
  wholesalePrice: string;
  wholesalePiecePrice: string;
  wholesaleMinQty: string;
  ikpu: string;
  packageCode: string;
  unitUz: string;
  unitRu: string;
  descUz: string;
  descRu: string;
  inStock: boolean;
  featured: boolean;
  sortOrder: string;
  images: string[];
  specs: ProductSpec[];
  fiscalParts: PartRow[];
};

/** Chekdagi qator (pachka ichidagi alohida tovar) — formada matn ko'rinishida */
type PartRow = { name: string; ikpu: string; packageCode: string; piecePrice: string };

function fromProduct(p: Product | undefined, categories: Category[]): FormState {
  return {
    nameUz: p?.name.uz ?? "",
    nameRu: p?.name.ru ?? "",
    slug: p?.slug ?? "",
    sku: p?.sku ?? "",
    categoryId: p?.categoryId ?? categories[0]?.id ?? "",
    size: p?.size ?? "",
    price: p ? String(p.price) : "",
    piecePrice: p?.piecePrice != null ? String(p.piecePrice) : "",
    packQty: p ? (p.packQty != null ? String(p.packQty) : "") : "500",
    wholesalePrice: p?.wholesalePrice != null ? String(p.wholesalePrice) : "",
    wholesalePiecePrice: p?.wholesalePiecePrice != null ? String(p.wholesalePiecePrice) : "",
    wholesaleMinQty: p?.wholesaleMinQty != null ? String(p.wholesaleMinQty) : "",
    ikpu: p?.ikpu ?? "",
    packageCode: p?.packageCode ?? "",
    unitUz: p?.unit.uz ?? "pachka",
    unitRu: p?.unit.ru ?? "пачка",
    descUz: p?.description.uz ?? "",
    descRu: p?.description.ru ?? "",
    inStock: p?.inStock ?? true,
    featured: p?.featured ?? false,
    sortOrder: p ? String(p.sortOrder) : "0",
    images: p?.images ?? [],
    specs: p?.specs ?? [],
    fiscalParts: (p?.fiscalParts ?? []).map((x) => ({ name: x.name, ikpu: x.ikpu, packageCode: x.packageCode, piecePrice: String(x.piecePrice) })),
  };
}

export function ProductForm({ categories, product }: { categories: Category[]; product?: Product }) {
  const router = useRouter();
  const [f, setF] = useState<FormState>(() => fromProduct(product, categories));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!!product);

  const packMode = f.packQty.trim() !== "";
  const packPrice = packMode && f.piecePrice.trim() !== "" ? Number(f.piecePrice.replace(/\s/g, "")) * Number(f.packQty.replace(/\s/g, "")) : null;

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((s) => ({ ...s, [k]: v }));

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError("");
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || "Yuklanmadi");
        urls.push(json.url);
      }
      setF((s) => ({ ...s, images: [...s.images, ...urls] }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Yuklanmadi");
    } finally {
      setUploading(false);
    }
  }

  function moveImage(i: number, dir: -1 | 1) {
    setF((s) => {
      const imgs = [...s.images];
      const j = i + dir;
      if (j < 0 || j >= imgs.length) return s;
      [imgs[i], imgs[j]] = [imgs[j], imgs[i]];
      return { ...s, images: imgs };
    });
  }

  function setPart(i: number, patch: Partial<PartRow>) {
    setF((s) => ({ ...s, fiscalParts: s.fiscalParts.map((x, idx) => (idx === i ? { ...x, ...patch } : x)) }));
  }
  const partsSum = f.fiscalParts.reduce((sum, x) => sum + (Number(x.piecePrice.replace(/\s/g, "")) || 0), 0);
  const pieceNum = Number(f.piecePrice.replace(/\s/g, "")) || 0;

  function setSpec(i: number, patch: Partial<{ uz: string; ru: string; valueUz: string; valueRu: string }>) {
    setF((s) => ({
      ...s,
      specs: s.specs.map((sp, idx) =>
        idx === i
          ? {
              label: { uz: patch.uz ?? sp.label.uz, ru: patch.ru ?? sp.label.ru },
              value: { uz: patch.valueUz ?? sp.value.uz, ru: patch.valueRu ?? sp.value.ru },
            }
          : sp,
      ),
    }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    const body = {
      name: { uz: f.nameUz, ru: f.nameRu },
      slug: f.slug,
      sku: f.sku,
      categoryId: f.categoryId,
      size: f.size,
      price: f.price.replace(/\s/g, ""),
      piecePrice: f.piecePrice.replace(/\s/g, ""),
      packQty: f.packQty.replace(/\s/g, ""),
      wholesalePrice: f.wholesalePrice.replace(/\s/g, ""),
      wholesalePiecePrice: f.wholesalePiecePrice.replace(/\s/g, ""),
      wholesaleMinQty: f.wholesaleMinQty.replace(/\s/g, ""),
      ikpu: f.ikpu,
      packageCode: f.packageCode,
      unit: { uz: f.unitUz, ru: f.unitRu },
      description: { uz: f.descUz, ru: f.descRu },
      inStock: f.inStock,
      featured: f.featured,
      sortOrder: f.sortOrder,
      images: f.images,
      specs: f.specs,
      fiscalParts: f.fiscalParts,
    };
    try {
      const res = await fetch(product ? `/api/admin/products/${product.id}` : "/api/admin/products", {
        method: product ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Saqlanmadi");
      if (product) {
        setSaved(true);
        set("slug", json.product.slug);
        router.refresh();
      } else {
        router.push(`/admin/products/${json.product.id}`);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Saqlanmadi");
    } finally {
      setSaving(false);
    }
  }

  const section = "rounded-2xl border border-line bg-white p-5 sm:p-6";
  const h = "mb-4 text-base font-extrabold";

  return (
    <form onSubmit={onSubmit} className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <div className="flex min-w-0 flex-col gap-6">
        <section className={section}>
          <h2 className={h}>Asosiy ma’lumot</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={ui.label} htmlFor="nameUz">Nomi (o‘zbekcha) *</label>
              <input
                id="nameUz"
                required
                className={ui.input}
                value={f.nameUz}
                onChange={(e) => {
                  set("nameUz", e.target.value);
                  if (!slugTouched) set("slug", slugify(e.target.value));
                }}
              />
            </div>
            <div>
              <label className={ui.label} htmlFor="nameRu">Nomi (ruscha) *</label>
              <input id="nameRu" required className={ui.input} value={f.nameRu} onChange={(e) => set("nameRu", e.target.value)} />
            </div>
            <div>
              <label className={ui.label} htmlFor="slug">URL (slug)</label>
              <input
                id="slug"
                className={ui.input}
                value={f.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", e.target.value);
                }}
              />
              <p className="mt-1 text-xs text-muted">/uz/product/{f.slug || "…"}</p>
            </div>
            <div>
              <label className={ui.label} htmlFor="sku">Artikul</label>
              <input id="sku" className={ui.input} value={f.sku} onChange={(e) => set("sku", e.target.value)} />
            </div>
            <div>
              <label className={ui.label} htmlFor="cat">Bo‘lim *</label>
              <select id="cat" className={ui.input} value={f.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name.uz}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={ui.label} htmlFor="size">O‘lcham (filtr uchun)</label>
              <input id="size" className={ui.input} placeholder="10×120" value={f.size} onChange={(e) => set("size", e.target.value)} />
            </div>
          </div>
        </section>

        <section className={section}>
          <h2 className={h}>Tavsif</h2>
          <div className="grid gap-4">
            <div>
              <label className={ui.label} htmlFor="descUz">O‘zbekcha</label>
              <textarea id="descUz" rows={5} className={ui.textarea} value={f.descUz} onChange={(e) => set("descUz", e.target.value)} />
            </div>
            <div>
              <label className={ui.label} htmlFor="descRu">Ruscha</label>
              <textarea id="descRu" rows={5} className={ui.textarea} value={f.descRu} onChange={(e) => set("descRu", e.target.value)} />
            </div>
          </div>
        </section>

        <section className={section}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold">Xususiyatlar</h2>
            <button
              type="button"
              className={ui.btnGhost}
              onClick={() => set("specs", [...f.specs, { label: { uz: "", ru: "" }, value: { uz: "", ru: "" } }])}
            >
              <PlusIcon size={16} /> Qator qo‘shish
            </button>
          </div>
          {f.specs.length === 0 && <p className="text-sm text-muted">Masalan: Diametr — 10 mm, Uzunlik — 120 mm.</p>}
          <div className="flex flex-col gap-3">
            {f.specs.map((s, i) => (
              <div key={i} className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-[1fr_1fr_auto]">
                <input aria-label="Nomi (uz)" placeholder="Nomi (uz)" className={ui.input} value={s.label.uz} onChange={(e) => setSpec(i, { uz: e.target.value })} />
                <input aria-label="Nomi (ru)" placeholder="Nomi (ru)" className={ui.input} value={s.label.ru} onChange={(e) => setSpec(i, { ru: e.target.value })} />
                <button
                  type="button"
                  onClick={() => set("specs", f.specs.filter((_, idx) => idx !== i))}
                  className="flex h-12 w-12 items-center justify-center rounded-lg text-muted hover:bg-brand-red-50 hover:text-brand-red-600 sm:row-span-2"
                  aria-label="Qatorni o‘chirish"
                >
                  <TrashIcon size={18} />
                </button>
                <input aria-label="Qiymati (uz)" placeholder="Qiymati (uz)" className={ui.input} value={s.value.uz} onChange={(e) => setSpec(i, { valueUz: e.target.value })} />
                <input aria-label="Qiymati (ru)" placeholder="Qiymati (ru)" className={ui.input} value={s.value.ru} onChange={(e) => setSpec(i, { valueRu: e.target.value })} />
              </div>
            ))}
          </div>
        </section>

        <section className={section}>
          <h2 className={h}>Rasmlar</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {f.images.map((src, i) => (
              <div key={src + i} className="flex flex-col gap-2 rounded-xl border border-line p-2">
                <div className="aspect-square overflow-hidden rounded-lg bg-brand-blue-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-contain p-2" />
                </div>
                <div className="flex items-center justify-between">
                  <button type="button" onClick={() => moveImage(i, -1)} disabled={i === 0} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-brand-blue-50 disabled:opacity-30" aria-label="Chapga">
                    <ArrowLeftIcon size={16} />
                  </button>
                  {i === 0 && <span className="text-[11px] font-bold text-brand-blue">ASOSIY</span>}
                  <button type="button" onClick={() => set("images", f.images.filter((_, idx) => idx !== i))} className="flex h-8 w-8 items-center justify-center rounded-lg text-brand-red-600 hover:bg-brand-red-50" aria-label="Rasmni olib tashlash">
                    <TrashIcon size={16} />
                  </button>
                  <button type="button" onClick={() => moveImage(i, 1)} disabled={i === f.images.length - 1} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-brand-blue-50 disabled:opacity-30" aria-label="O‘ngga">
                    <ArrowRightIcon size={16} />
                  </button>
                </div>
              </div>
            ))}
            <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-brand-blue-100 text-sm font-semibold text-brand-blue hover:border-brand-blue hover:bg-brand-blue-50">
              <PlusIcon size={24} />
              {uploading ? "Yuklanmoqda…" : "Rasm yuklash"}
              <input type="file" accept="image/png,image/jpeg,image/webp" multiple className="sr-only" onChange={(e) => upload(e.target.files)} disabled={uploading} />
            </label>
          </div>
          <p className="mt-3 text-xs text-muted">PNG, JPG yoki WEBP, 5 MB gacha. Birinchi rasm katalogda ko‘rinadi.</p>
        </section>
      </div>

      <div className="flex flex-col gap-6">
        <section className={section}>
          <h2 className={h}>Narx</h2>
          <div className="grid gap-4">
            <div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={ui.label} htmlFor="piecePrice">1 dona narxi, so‘m</label>
                  <input id="piecePrice" inputMode="numeric" className={ui.input} value={f.piecePrice} onChange={(e) => set("piecePrice", e.target.value)} placeholder="890" />
                </div>
                <div>
                  <label className={ui.label} htmlFor="packQty">Pachkada, dona</label>
                  <input id="packQty" inputMode="numeric" className={ui.input} value={f.packQty} onChange={(e) => set("packQty", e.target.value)} placeholder="500" />
                </div>
              </div>
              {packMode ? (
                <p className="mt-3 rounded-lg bg-brand-blue-50 px-3 py-2 text-sm font-semibold text-brand-blue">
                  1 pachka narxi: {packPrice != null ? `${formatNumber(packPrice)} so‘m` : "—"}
                </p>
              ) : (
                <div className="mt-3">
                  <label className={ui.label} htmlFor="price">Narx (1 birlik), so‘m *</label>
                  <input id="price" required inputMode="numeric" className={ui.input} value={f.price} onChange={(e) => set("price", e.target.value)} />
                  <p className="mt-1 text-xs text-muted">Pachkada sotilmasa, “Pachkada” maydonini bo‘sh qoldiring.</p>
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={ui.label} htmlFor="unitUz">Birlik (uz)</label>
                <input id="unitUz" className={ui.input} value={f.unitUz} onChange={(e) => set("unitUz", e.target.value)} />
              </div>
              <div>
                <label className={ui.label} htmlFor="unitRu">Birlik (ru)</label>
                <input id="unitRu" className={ui.input} value={f.unitRu} onChange={(e) => set("unitRu", e.target.value)} />
              </div>
            </div>
            <div className="rounded-xl border border-dashed border-brand-blue-100 p-3">
              <p className="mb-2 text-sm font-bold">Hajm chegirmasi</p>
              <div className="grid grid-cols-2 gap-3">
                {packMode ? (
                  <div>
                    <label className={ui.label} htmlFor="wpp">Chegirmali 1 dona</label>
                    <input id="wpp" inputMode="numeric" className={ui.input} value={f.wholesalePiecePrice} onChange={(e) => set("wholesalePiecePrice", e.target.value)} placeholder="850" />
                  </div>
                ) : (
                  <div>
                    <label className={ui.label} htmlFor="wp">Chegirmali narx</label>
                    <input id="wp" inputMode="numeric" className={ui.input} value={f.wholesalePrice} onChange={(e) => set("wholesalePrice", e.target.value)} placeholder="—" />
                  </div>
                )}
                <div>
                  <label className={ui.label} htmlFor="wq">{packMode ? "… pachkadan boshlab" : "… dan boshlab"}</label>
                  <input id="wq" inputMode="numeric" className={ui.input} value={f.wholesaleMinQty} onChange={(e) => set("wholesaleMinQty", e.target.value)} placeholder={packMode ? "20" : "1000"} />
                </div>
              </div>
              <p className="mt-2 text-xs text-muted">
                {packMode && f.wholesalePiecePrice && f.wholesaleMinQty
                  ? `${f.wholesaleMinQty} pachka va undan ko‘p olinsa, 1 pachka = ${formatNumber(Number(f.wholesalePiecePrice.replace(/\s/g, "")) * Number(f.packQty.replace(/\s/g, "")))} so‘m.`
                  : "Chegirma kerak bo‘lmasa, ikkala maydonni bo‘sh qoldiring."}
              </p>
            </div>
          </div>
        </section>

        <section className={section}>
          <h2 className={h}>Soliq cheki (Payme / Click)</h2>
          <p className="mb-3 text-sm text-muted">
            Kodlar tasnif.soliq.uz saytidan olinadi (buxgalteringiz biladi). To‘ldirilsa, onlayn to‘lovda mijozga soliq cheki chiqadi.
          </p>

          <div className="rounded-xl border border-line p-3 sm:p-4">
            <p className="text-sm font-extrabold">Pachkada alohida tovarlar (masalan, dyubel va mix)</p>
            <p className="mb-3 text-xs text-muted">Har biri chekda alohida qator bo‘ladi: o‘z nomi, MXIK kodi va narxi bilan.</p>
            <div className="flex flex-col gap-3">
              {f.fiscalParts.map((x, i) => (
                <div key={i} className="rounded-xl bg-brand-blue-50/60 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-extrabold text-muted">{i + 1}-qator</span>
                    <button
                      type="button"
                      onClick={() => set("fiscalParts", f.fiscalParts.filter((_, idx) => idx !== i))}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-brand-red-50 hover:text-brand-red-600"
                      aria-label={`${i + 1}-qatorni o‘chirish`}
                    >
                      <TrashIcon size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="col-span-2">
                      <label className={ui.label} htmlFor={`fp-n-${i}`}>Chekdagi nomi</label>
                      <input id={`fp-n-${i}`} className={ui.input} value={x.name} onChange={(e) => setPart(i, { name: e.target.value })} placeholder={i === 0 ? "Дюбель ECONOM 8*135 мм" : "Гвоздь МT-135 (с термоголовкой)"} maxLength={60} />
                    </div>
                    <div className="col-span-2">
                      <label className={ui.label} htmlFor={`fp-c-${i}`}>MXIK (IKPU) kodi</label>
                      <input id={`fp-c-${i}`} inputMode="numeric" className={ui.input} value={x.ikpu} onChange={(e) => setPart(i, { ikpu: e.target.value })} placeholder="17 xonali kod" />
                    </div>
                    <div>
                      <label className={ui.label} htmlFor={`fp-p-${i}`}>Qadoq kodi</label>
                      <input id={`fp-p-${i}`} inputMode="numeric" className={ui.input} value={x.packageCode} onChange={(e) => setPart(i, { packageCode: e.target.value })} placeholder="1501419" />
                    </div>
                    <div>
                      <label className={ui.label} htmlFor={`fp-s-${i}`}>1 dona narxi</label>
                      <input id={`fp-s-${i}`} inputMode="numeric" className={ui.input} value={x.piecePrice} onChange={(e) => setPart(i, { piecePrice: e.target.value })} placeholder="so‘m" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              className={`${ui.btnGhost} mt-3 w-full justify-center`}
              onClick={() => set("fiscalParts", [...f.fiscalParts, { name: "", ikpu: "", packageCode: "", piecePrice: "" }])}
            >
              <PlusIcon size={16} /> Qator qo‘shish
            </button>
            {f.fiscalParts.length > 0 && packMode && (
              <p className={`mt-3 text-xs font-bold ${partsSum === pieceNum ? "text-[#15803d]" : "text-brand-red-600"}`}>
                Qatorlar yig‘indisi: {formatNumber(partsSum)} so‘m · mahsulotning 1 dona narxi: {formatNumber(pieceNum)} so‘m
                {partsSum === pieceNum ? " ✓" : " — teng bo‘lishi kerak"}
              </p>
            )}
            {f.fiscalParts.length === 0 && (
              <p className="text-xs text-muted">Pachkada bitta tovar bo‘lsa, qator qo‘shmang — pastdagi ikki maydon yetarli.</p>
            )}
          </div>

          {f.fiscalParts.length === 0 && (
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <label className={ui.label} htmlFor="ikpu">MXIK (IKPU) kodi</label>
                <input id="ikpu" inputMode="numeric" className={ui.input} value={f.ikpu} onChange={(e) => set("ikpu", e.target.value)} placeholder="17 xonali kod" />
              </div>
              <div>
                <label className={ui.label} htmlFor="pkg">Qadoq kodi</label>
                <input id="pkg" inputMode="numeric" className={ui.input} value={f.packageCode} onChange={(e) => set("packageCode", e.target.value)} placeholder="masalan 1501419" />
              </div>
            </div>
          )}
        </section>

        <section className={section}>
          <h2 className={h}>Ko‘rinish</h2>
          <div className="flex flex-col gap-3">
            <label className="flex items-center gap-3 text-sm font-semibold">
              <input type="checkbox" checked={f.inStock} onChange={(e) => set("inStock", e.target.checked)} className="h-5 w-5 accent-brand-blue" />
              Mavjud (o‘chirilsa — saytda ham, botda ham buyurtma berib bo‘lmaydi)
            </label>
            <label className="flex items-center gap-3 text-sm font-semibold">
              <input type="checkbox" checked={f.featured} onChange={(e) => set("featured", e.target.checked)} className="h-5 w-5 accent-brand-blue" />
              Bosh sahifada ko‘rsatish
            </label>
            <div>
              <label className={ui.label} htmlFor="sort">Tartib raqami</label>
              <input id="sort" inputMode="numeric" className={ui.input} value={f.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} />
            </div>
          </div>
        </section>

        <div className="sticky bottom-4 flex flex-col gap-2 rounded-2xl border border-line bg-white p-4 shadow-sm">
          {error && <p role="alert" className="text-sm font-semibold text-brand-red-600">{error}</p>}
          {saved && <p role="status" className="text-sm font-semibold text-brand-blue">Saqlandi ✓</p>}
          <button type="submit" disabled={saving || uploading} className={ui.btnPrimary}>
            {saving ? "Saqlanmoqda…" : product ? "O‘zgarishlarni saqlash" : "Mahsulotni yaratish"}
          </button>
          <button type="button" onClick={() => router.push("/admin/products")} className={ui.btnGhost}>
            Ro‘yxatga qaytish
          </button>
        </div>
      </div>
    </form>
  );
}
