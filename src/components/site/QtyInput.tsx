"use client";

import { useEffect, useState } from "react";
import { MinusIcon, PlusIcon } from "../Icons";

export function QtyInput({
  value,
  onChange,
  labels,
  id,
  size = "md",
}: {
  value: number;
  onChange: (v: number) => void;
  labels: { decrease: string; increase: string; qty: string };
  id?: string;
  size?: "sm" | "md";
}) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);

  const h = size === "sm" ? "h-10" : "h-12";
  const commit = (raw: string) => {
    const n = Math.max(1, Math.min(10_000_000, Math.round(Number(raw)) || 1));
    onChange(n);
    setText(String(n));
  };

  return (
    <div className={`inline-flex ${h} items-stretch overflow-hidden rounded-lg border border-line bg-white`}>
      <button
        type="button"
        onClick={() => onChange(Math.max(1, value - 1))}
        className="flex w-10 items-center justify-center text-ink hover:bg-brand-blue-50 disabled:opacity-40"
        disabled={value <= 1}
        aria-label={labels.decrease}
      >
        <MinusIcon size={16} />
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={1}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit((e.target as HTMLInputElement).value);
        }}
        aria-label={labels.qty}
        className="w-20 border-x border-line text-center text-[15px] font-bold text-ink focus:outline-none"
      />
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        className="flex w-10 items-center justify-center text-ink hover:bg-brand-blue-50"
        aria-label={labels.increase}
      >
        <PlusIcon size={16} />
      </button>
    </div>
  );
}
