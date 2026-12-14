"use client";

import { useState } from "react";

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const list = images.length ? images : ["/images/placeholder.svg"];
  const [i, setI] = useState(0);
  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-brand-blue-50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={list[i]} alt={alt} className="absolute inset-0 h-full w-full object-contain p-8" />
      </div>
      {list.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {list.map((src, idx) => (
            <button
              key={src + idx}
              type="button"
              onClick={() => setI(idx)}
              aria-label={`${alt} — ${idx + 1}`}
              aria-pressed={idx === i}
              className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-brand-blue-50 transition-colors ${
                idx === i ? "border-brand-blue" : "border-transparent hover:border-brand-blue-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="absolute inset-0 h-full w-full object-contain p-2" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
