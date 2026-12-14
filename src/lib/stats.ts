import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { DATA_DIR } from "./db";
import { createSeed } from "./seed";
import { pgMutateKey, pgReadKey, usePg } from "./pg";

/**
 * Saytning o'z tashrif statistikasi (tashqi xizmatsiz).
 * Ko'rishlar xotirada yig'ilib, har 15 soniyada bir marta bazaga yoziladi.
 */
export type DayStats = {
  /** sahifa ko'rishlar */
  v: number;
  /** noyob tashrifchilar (qisqa anonim ID) */
  u: string[];
  /** sahifalar */
  p: Record<string, number>;
  /** manbalar (yangi seanslar) */
  s: Record<string, number>;
  /** qurilma: mobile / desktop */
  d: Record<string, number>;
};
export type Stats = { days: Record<string, DayStats> };

const KEY = "stats";
const FILE = path.join(DATA_DIR, "stats.json");
const KEEP_DAYS = 120;
const init = (): Stats => ({ days: {} });

export type TrackEvent = { day: string; path: string; source: string | null; device: string; visitor: string };

let buffer: TrackEvent[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
let flushing: Promise<void> | null = null;

/** Toshkent vaqti bo'yicha sana: 2026-10-29 */
export function tashkentDay(t = Date.now()): string {
  return new Date(t + 5 * 3600_000).toISOString().slice(0, 10);
}

function apply(st: Stats, events: TrackEvent[]) {
  st.days ??= {};
  for (const e of events) {
    const d = (st.days[e.day] ??= { v: 0, u: [], p: {}, s: {}, d: {} });
    d.v += 1;
    if (!d.u.includes(e.visitor)) d.u.push(e.visitor);
    if (d.p[e.path] != null || Object.keys(d.p).length < 300) d.p[e.path] = (d.p[e.path] ?? 0) + 1;
    if (e.source) d.s[e.source] = (d.s[e.source] ?? 0) + 1;
    d.d[e.device] = (d.d[e.device] ?? 0) + 1;
  }
  const cut = tashkentDay(Date.now() - KEEP_DAYS * 86400_000);
  for (const k of Object.keys(st.days)) if (k < cut) delete st.days[k];
}

async function readFileStats(): Promise<Stats> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Stats;
  } catch {
    return init();
  }
}

async function flush(): Promise<void> {
  if (flushing) return flushing;
  if (!buffer.length) return;
  const events = buffer;
  buffer = [];
  flushing = (async () => {
    try {
      if (usePg()) {
        await pgMutateKey<Stats>(KEY, createSeed, init, (st) => apply(st, events));
      } else {
        const st = await readFileStats();
        apply(st, events);
        await fs.mkdir(DATA_DIR, { recursive: true });
        const tmp = `${FILE}.${process.pid}.${Date.now()}.tmp`;
        await fs.writeFile(tmp, JSON.stringify(st), "utf8");
        await fs.rename(tmp, FILE);
      }
    } catch (err) {
      console.error("Stats flush error:", err);
      buffer = events.concat(buffer).slice(-5000);
    } finally {
      flushing = null;
    }
  })();
  return flushing;
}

export function record(e: TrackEvent): void {
  buffer.push(e);
  if (buffer.length > 5000) buffer = buffer.slice(-5000);
  if (!timer) {
    timer = setTimeout(() => {
      timer = null;
      void flush();
    }, 15_000);
  }
}

export async function readStats(): Promise<Stats> {
  await flush();
  if (usePg()) return pgReadKey<Stats>(KEY, createSeed, init);
  return readFileStats();
}

/** Manbani aniqlash: utm_source yoki referrer domeni */
export function classifySource(ref: string, utm: string, siteHost: string): string {
  const u = utm.trim().toLowerCase();
  if (u) {
    if (u.includes("insta") || u === "ig") return "Instagram";
    if (u.includes("tg") || u.includes("telegram")) return "Telegram";
    if (u.includes("face") || u === "fb") return "Facebook";
    if (u.includes("google")) return "Google";
    if (u.includes("yandex")) return "Yandex";
    if (u.includes("tiktok")) return "TikTok";
    if (u.includes("youtube")) return "YouTube";
    return u.slice(0, 30);
  }
  let host = "";
  try {
    host = new URL(ref).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "To‘g‘ridan-to‘g‘ri";
  }
  if (!host || host === siteHost) return "To‘g‘ridan-to‘g‘ri";
  if (host.includes("google.")) return "Google";
  if (host.includes("yandex.") || host.includes("ya.ru")) return "Yandex";
  if (host.includes("instagram.") || host === "l.instagram.com") return "Instagram";
  if (host === "t.me" || host.includes("telegram")) return "Telegram";
  if (host.includes("facebook.") || host === "fb.com" || host === "l.facebook.com") return "Facebook";
  if (host.includes("tiktok.")) return "TikTok";
  if (host.includes("youtube.") || host === "youtu.be") return "YouTube";
  if (host.includes("bing.")) return "Bing";
  if (host.includes("olx.")) return "OLX";
  if (host === "woolstone.uz") return "woolstone.uz";
  return host.slice(0, 40);
}
