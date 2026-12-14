"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { Category, Product } from "@/lib/types";
import { ui } from "@/lib/ui";
import { formatNumber } from "@/lib/format";
import { SearchIcon, TrashIcon } from "../Icons";

async function patch(id: string, body: Record<string, unknown>) {
  const res = await fetch(`/api/admin/products/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Saqlanmadi");
}

function PriceCell({ product, field }: { product: Product; field: "price" | "piecePrice" | "wholesalePrice" | "wholesalePiecePrice" }) {
  const router = useRouter();
  const initial = product[field] ?? null;
  const [value, setValue] = useState(initial == null ? "" : String(initial));
  const [state, setState] = useState<"idle" | "saving" | "ok" | "err">("idle");

  async function save() {
    const normalized = value.replace(/\s/g, "");
    if (normalized === (initial == null ? "" : String(initial))) return;
    if (!field.startsWith("wholesale") && normalized === "") {
      setValue(String(initial));
      return;
    }
    setState("saving");
    try {
      await patch(product.id, { [field]: normalized === "" ? null : Number(normalized) });
      setState("ok");
      setTimeout(() => setState("idle"), 1200);
      router.refresh();
    } catch (e) {
      setState("err");
      alert(e instanceof Error ? e.message : "Xatolik");
    }
  }

  return (
    <input
      type="text"
      inputMode="numeric"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
      placeholder="—"
      aria-label={field.startsWith("wholesale") ? `Chegirma narxi: ${product.name.uz}` : `Narx: ${product.name.uz}`}
      className={`h-10 w-28 rounded-lg border px-3 text-right text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-blue/20 ${
        state === "ok" ? "border-brand-blue bg-brand-blue-50" : state === "err" ? "border-brand-red-600" : "border-line"
      }`}
    />
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition-colors ${checked ? "bg-brand-blue" : "bg-gray-300"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

export function ProductsTable({ products, categories }: { products: Product[]; categories: Category[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [flags, setFlags] = useState<Record<string, { inStock: boolean; featured: boolean }>>(() =>
    Object.fromEntries(products.map((p) => [p.id, { inStock: p.inStock, featured: p.featured }])),
  );

  const list = useMemo(() => {
    const nq = q.toLowerCase().trim();
    return products.filter(
      (p) =>
        (!cat || p.categoryId === cat) &&
        (!nq || `${p.name.uz} ${p.name.ru} ${p.sku} ${p.size}`.toLowerCase().includes(nq)),
    );
  }, [products, q, cat]);

  async function toggle(p: Product, key: "inStock" | "featured", v: boolean) {
    setFlags((f) => ({ ...f, [p.id]: { ...f[p.id], [key]: v } }));
    try {
      await patch(p.id, { [key]: v });
    } catch (e) {
      setFlags((f) => ({ ...f, [p.id]: { ...f[p.id], [key]: !v } }));
      alert(e instanceof Error ? e.message : "Xatolik");
    }
  }

  async function remove(p: Product) {
    if (!confirm(`"${p.name.uz}" o‘chirilsinmi? Bu amalni qaytarib bo‘lmaydi.`)) return;
    const res = await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    if (!res.ok) return alert("O‘chirilmadi");
    router.refresh();
  }

  const catName = (id: string) => categories.find((c) => c.id === id)?.name.uz || id;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Qidirish</span>
          <SearchIcon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nomi, artikul yoki o‘lcham" className={`${ui.input} pl-10`} />
        </label>
        <label>
          <span className="sr-only">Bo‘lim</span>
          <select value={cat} onChange={(e) => setCat(e.target.value)} className={`${ui.input} sm:w-56`}>
            <option value="">Barcha bo‘limlar</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name.uz}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-brand-blue-50 text-left text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Mahsulot</th>
              <th className="px-4 py-3 font-semibold">Bo‘lim</th>
              <th className="px-4 py-3 text-right font-semibold">Narx, so‘m <span className="block text-[11px] font-normal">pachkali: 1 dona</span></th>
              <th className="px-4 py-3 text-right font-semibold">Chegirma, so‘m <span className="block text-[11px] font-normal">pachkali: 1 dona</span></th>
              <th className="px-4 py-3 font-semibold">Mavjud</th>
              <th className="px-4 py-3 font-semibold">Ommabop</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list.map((p) => (
              <tr key={p.id} className="align-middle">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-brand-blue-50">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.images[0] || "/images/placeholder.svg"} alt="" className="h-full w-full object-contain p-1" />
                    </div>
                    <div className="min-w-0">
                      <Link href={`/admin/products/${p.id}`} className="font-bold hover:text-brand-blue">{p.name.uz}</Link>
                      <p className="text-xs text-muted">{p.sku || "—"} · {p.size || "—"}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted">{catName(p.categoryId)}</td>
                <td className="px-4 py-3 text-right">
                  <PriceCell key={`${p.id}-${p.price}`} product={p} field={p.packQty ? "piecePrice" : "price"} />
                  {p.packQty ? <p className="mt-1 text-xs text-muted">pachka ({p.packQty}): {formatNumber(p.price)}</p> : null}
                </td>
                <td className="px-4 py-3 text-right">
                  <PriceCell key={`${p.id}-w-${p.wholesalePrice}`} product={p} field={p.packQty ? "wholesalePiecePrice" : "wholesalePrice"} />
                  {p.wholesaleMinQty != null ? (
                    <p className="mt-1 text-xs text-muted">{p.wholesaleMinQty}+ {p.packQty ? "pachkadan" : "dan"}</p>
                  ) : (
                    <p className="mt-1 text-xs text-muted">mahsulot sahifasida sozlanadi</p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <Toggle checked={flags[p.id]?.inStock ?? p.inStock} onChange={(v) => toggle(p, "inStock", v)} label={`Mavjud: ${p.name.uz}`} />
                </td>
                <td className="px-4 py-3">
                  <Toggle checked={flags[p.id]?.featured ?? p.featured} onChange={(v) => toggle(p, "featured", v)} label={`Ommabop: ${p.name.uz}`} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <Link href={`/admin/products/${p.id}`} className={ui.btnGhost}>Tahrirlash</Link>
                    <button type="button" onClick={() => remove(p)} className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-brand-red-50 hover:text-brand-red-600" aria-label={`O‘chirish: ${p.name.uz}`}>
                      <TrashIcon size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-muted">Mahsulot topilmadi</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
