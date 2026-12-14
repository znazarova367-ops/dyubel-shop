"use client";

import Link from "next/link";
import { useState } from "react";
import type { Lang, Product } from "@/lib/types";
import { gp } from "@/lib/i18n-gp";
import { calculate } from "@/lib/calc";
import { ArrowRightIcon } from "../Icons";

const OPTIONS = [50, 80, 100, 120];
const AREA = 200;

/** Bosh sahifadagi "Tez hisob" bloki */
export function QuickCalc({ products, lang }: { products: Product[]; lang: Lang }) {
  const g = gp(lang);
  const [th, setTh] = useState(80);
  const r = calculate(products, AREA, th, "mid");
  const pk = lang === "uz" ? "pachka" : "пачк.";
  return (
    <div className="relative flex h-full flex-col rounded-[28px] bg-white p-6 shadow-[inset_0_0_0_1px_var(--color-line)] sm:p-7">
      <span className="text-[11.5px] font-extrabold uppercase tracking-[0.12em] text-brand-blue">{g.quickTag}</span>
      <h3 className="mt-2 text-2xl font-black tracking-[-0.035em]">{g.quickTitle}</h3>
      <div className="mt-4 grid grid-cols-4 gap-1.5" role="radiogroup" aria-label={g.quickTitle}>
        {OPTIONS.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={th === o}
            onClick={() => setTh(o)}
            className={`h-10 rounded-xl text-[13px] font-extrabold transition-colors ${th === o ? "bg-brand-blue text-white" : "bg-[#f3f4f8] text-ink hover:bg-brand-blue-50"}`}
          >
            {o}
          </button>
        ))}
      </div>
      <div className="mt-auto flex items-end justify-between gap-3 pt-4">
        <div>
          <p className="text-xs font-bold text-muted">{r ? g.quickRec : g.quickNone}</p>
          {r && <p className="text-[28px] font-black tracking-[-0.03em] text-brand-blue">{r.product.size}</p>}
        </div>
        <div className="text-right">
          {r && <p className="text-xs font-bold text-muted">{AREA} m² → {r.packs} {pk}</p>}
          <Link href={`/${lang}/calculator`} className="mt-1 inline-flex items-center gap-1 text-sm font-extrabold text-brand-blue hover:text-brand-red-600">
            {g.quickMore} <ArrowRightIcon size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
