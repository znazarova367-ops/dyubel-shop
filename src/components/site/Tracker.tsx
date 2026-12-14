"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

function id(): string {
  try {
    let v = localStorage.getItem("ws_vid");
    if (!v) {
      v = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem("ws_vid", v);
    }
    return v;
  } catch {
    return "anon" + Math.random().toString(36).slice(2);
  }
}

/** Saytning o'z statistikasi uchun sahifa ko'rishni yuboradi */
export function Tracker({ ymId = "" }: { ymId?: string }) {
  const pathname = usePathname();
  const firstView = useRef(true);
  useEffect(() => {
    if (!pathname) return;
    // Yandex Metrika: sahifalar orasida o'tishni ham hisoblash (birinchi ko'rishni init o'zi yozadi)
    if (ymId && !firstView.current) {
      try {
        const ym = (window as unknown as { ym?: (...a: unknown[]) => void }).ym;
        ym?.(Number(ymId), "hit", window.location.href, { referer: document.referrer });
      } catch {}
    }
    firstView.current = false;
    let first = false;
    try {
      first = !sessionStorage.getItem("ws_s");
      sessionStorage.setItem("ws_s", "1");
    } catch {}
    let utm = "";
    try {
      utm = new URLSearchParams(window.location.search).get("utm_source") || "";
    } catch {}
    const body = JSON.stringify({ p: pathname, r: first ? document.referrer : "", v: id(), n: first, utm: first ? utm : "" });
    try {
      if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([body], { type: "text/plain" }));
      else fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
    } catch {}
  }, [pathname, ymId]);
  return null;
}
