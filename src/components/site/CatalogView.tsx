"use client";

import { useEffect, useMemo, useState } from "react";
import type { Category, Lang, Product } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { t } from "@/lib/format";
import { ui } from "@/lib/ui";
import { ProductCard } from "./ProductCard";
import { CloseIcon, FilterIcon, SearchIcon } from "../Icons";

type Sort = "popular" | "priceAsc" | "priceDesc" | "name";

function norm(s: string) {
  return s.toLowerCase().replace(/[x×х*]/g, "x").replace(/[ʻ‘’'`ʼ]/g, "").replace(/\s+/g, " ").trim();
}

export function CatalogView({
  products,
  categories,
  lang,
  initialQ,
  initialCat,
}: {
  products: Product[];
  categories: Category[];
  lang: Lang;
  initialQ: string;
  initialCat: string;
}) {
  const d = getDict(lang);
  const [q, setQ] = useState(initialQ);
  const [cat, setCat] = useState(initialCat);
  const [size, setSize] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState<Sort>("popular");
  const [showFilters, setShowFilters] = useState(false);

  // URL bilan sinxronlash (ulashish va orqaga qaytish uchun)
  useEffect(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (cat) params.set("cat", cat);
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, [q, cat]);

  const inCategory = useMemo(() => (cat ? products.filter((p) => p.categoryId === cat) : products), [products, cat]);

  const sizes = useMemo(() => {
    const set = new Set(inCategory.map((p) => p.size).filter(Boolean));
    return [...set].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [inCategory]);

  const result = useMemo(() => {
    const nq = norm(q);
    const min = minPrice ? Number(minPrice) : null;
    const max = maxPrice ? Number(maxPrice) : null;
    const list = inCategory.filter((p) => {
      if (size && p.size !== size) return false;
      if (inStock && !p.inStock) return false;
      if (min !== null && p.price < min) return false;
      if (max !== null && p.price > max) return false;
      if (nq) {
        const hay = norm(`${p.name.uz} ${p.name.ru} ${p.sku} ${p.size}`);
        if (!nq.split(" ").every((w) => hay.includes(w))) return false;
      }
      return true;
    });
    const sorted = [...list];
    if (sort === "priceAsc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "priceDesc") sorted.sort((a, b) => b.price - a.price);
    if (sort === "name") sorted.sort((a, b) => a.name[lang].localeCompare(b.name[lang], undefined, { numeric: true }));
    if (sort === "popular") sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder);
    return sorted;
  }, [inCategory, q, size, inStock, minPrice, maxPrice, sort, lang]);

  const hasFilters = !!(q || cat || size || minPrice || maxPrice || inStock);
  const reset = () => {
    setQ("");
    setCat("");
    setSize("");
    setMinPrice("");
    setMaxPrice("");
    setInStock(false);
  };

  const filters = (
    <div className="flex flex-col gap-6">
      <fieldset>
        <legend className="mb-2 text-sm font-bold text-ink">{d.catalog.category}</legend>
        <div className="flex flex-col gap-1">
          {[{ id: "", name: d.catalog.all }, ...categories.map((c) => ({ id: c.id, name: c.name[lang] }))].map((c) => (
            <label key={c.id || "all"} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-[15px] hover:bg-brand-blue-50">
              <input
                type="radio"
                name="cat"
                checked={cat === c.id}
                onChange={() => {
                  setCat(c.id);
                  setSize("");
                }}
                className="h-4 w-4 accent-brand-blue"
              />
              <span className={cat === c.id ? "font-bold text-brand-blue" : "text-ink"}>{c.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {sizes.length > 1 && (
        <div>
          <label htmlFor="f-size" className="mb-2 block text-sm font-bold text-ink">{d.catalog.size}</label>
          <select id="f-size" value={size} onChange={(e) => setSize(e.target.value)} className={ui.input}>
            <option value="">{d.catalog.anySize}</option>
            {sizes.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      )}

      <fieldset>
        <legend className="mb-2 text-sm font-bold text-ink">{d.catalog.price}</legend>
        <div className="grid grid-cols-2 gap-2">
          <label>
            <span className="sr-only">{d.catalog.priceFrom}</span>
            <input type="number" min={0} inputMode="numeric" placeholder={d.catalog.priceFrom} value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className={ui.input} />
          </label>
          <label>
            <span className="sr-only">{d.catalog.priceTo}</span>
            <input type="number" min={0} inputMode="numeric" placeholder={d.catalog.priceTo} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className={ui.input} />
          </label>
        </div>
      </fieldset>

      <label className="flex cursor-pointer items-center gap-2.5 text-[15px] font-semibold">
        <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="h-4 w-4 accent-brand-blue" />
        {d.catalog.onlyInStock}
      </label>

      {hasFilters && (
        <button type="button" onClick={reset} className="self-start text-sm font-bold text-brand-red-600 hover:underline">
          {d.catalog.reset}
        </button>
      )}
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-44 rounded-[22px] bg-white p-5 shadow-[inset_0_0_0_1px_var(--color-line)]">{filters}</div>
      </aside>

      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">{d.catalog.search}</span>
            <SearchIcon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={d.catalog.search} className={`${ui.input} pl-10`} />
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className="inline-flex h-12 items-center gap-2 rounded-lg border border-line px-4 text-sm font-bold text-ink lg:hidden"
              aria-expanded={showFilters}
              aria-controls="mobile-filters"
            >
              {showFilters ? <CloseIcon size={18} /> : <FilterIcon size={18} />}
              {showFilters ? d.catalog.hideFilters : d.catalog.showFilters}
            </button>
            <label className="flex-1 sm:flex-none">
              <span className="sr-only">{d.catalog.sort}</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={`${ui.input} sm:w-52`}>
                <option value="popular">{d.catalog.sortPopular}</option>
                <option value="priceAsc">{d.catalog.sortPriceAsc}</option>
                <option value="priceDesc">{d.catalog.sortPriceDesc}</option>
                <option value="name">{d.catalog.sortName}</option>
              </select>
            </label>
          </div>
        </div>

        {showFilters && (
          <div id="mobile-filters" className="rounded-[22px] shadow-[inset_0_0_0_1px_var(--color-line)] bg-white p-5 lg:hidden">
            {filters}
          </div>
        )}

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="group" aria-label={d.catalog.category}>
          {[{ id: "", name: d.catalog.all }, ...categories.map((c) => ({ id: c.id, name: c.name[lang] }))].map((c) => (
            <button
              key={c.id || "all"}
              type="button"
              onClick={() => {
                setCat(c.id);
                setSize("");
              }}
              aria-pressed={cat === c.id}
              className={`h-10 shrink-0 rounded-full border px-4 text-sm font-bold transition-colors ${
                cat === c.id ? "border-brand-blue bg-brand-blue text-white" : "border-line bg-white text-ink hover:border-brand-blue"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <p className="text-sm font-semibold text-muted" aria-live="polite">
          {t(d.catalog.found, { n: result.length })}
        </p>

        {result.length === 0 ? (
          <div className="rounded-2xl bg-brand-blue-50 p-10 text-center text-muted">{d.catalog.empty}</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {result.map((p) => (
              <ProductCard key={p.id} product={p} lang={lang} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
