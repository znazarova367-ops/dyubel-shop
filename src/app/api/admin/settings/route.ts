import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { mutate } from "@/lib/db";
import { str } from "@/lib/validate";
import { youtubeEmbed } from "@/lib/video";

export const runtime = "nodejs";

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  if ("installVideoUrl" in b) {
    const url = str(b.installVideoUrl, 300);
    if (url && !youtubeEmbed(url)) return NextResponse.json({ error: "YouTube havolasi noto‘g‘ri" }, { status: 400 });
    await mutate((db) => {
      db.settings.installVideoUrl = url;
    });
  }
  if (b.bank && typeof b.bank === "object") {
    const r = b.bank as Record<string, unknown>;
    const digits = (v: unknown) => String(v ?? "").replace(/\D/g, "");
    const bank = {
      company: str(r.company, 150),
      inn: digits(r.inn),
      account: digits(r.account),
      bankName: str(r.bankName, 150),
      mfo: digits(r.mfo),
    };
    const anyFilled = Object.values(bank).some(Boolean);
    if (anyFilled) {
      if (!bank.company || !bank.bankName) return NextResponse.json({ error: "Kompaniya va bank nomini kiriting" }, { status: 400 });
      if (!/^\d{9}$/.test(bank.inn)) return NextResponse.json({ error: "STIR 9 ta raqam bo‘lishi kerak" }, { status: 400 });
      if (!/^\d{20}$/.test(bank.account)) return NextResponse.json({ error: "Hisob raqami 20 ta raqam bo‘lishi kerak" }, { status: 400 });
      if (!/^\d{5}$/.test(bank.mfo)) return NextResponse.json({ error: "MFO 5 ta raqam bo‘lishi kerak" }, { status: 400 });
    }
    await mutate((db) => {
      db.settings.bank = bank;
    });
  }
  if (b.card && typeof b.card === "object") {
    const r = b.card as Record<string, unknown>;
    const card = {
      number: String(r.number ?? "").replace(/\D/g, ""),
      holder: str(r.holder, 100),
      bank: str(r.bank, 100),
    };
    if (card.number || card.holder) {
      if (!/^\d{16}$/.test(card.number)) return NextResponse.json({ error: "Karta raqami 16 ta raqam bo‘lishi kerak" }, { status: 400 });
      if (!card.holder) return NextResponse.json({ error: "Karta egasining ismini kiriting" }, { status: 400 });
    }
    await mutate((db) => {
      db.settings.card = card;
    });
  }
  if (b.reviews && typeof b.reviews === "object") {
    const r = b.reviews as Record<string, unknown>;
    // Faqat Google havolalari (Xaritalar, qisqa havolalar)
    const okUrl = (u: string) => {
      if (!u) return true;
      try {
        const x = new URL(u);
        const h = x.hostname.toLowerCase();
        return x.protocol === "https:" && (h === "g.page" || h === "goo.gl" || h.endsWith(".goo.gl") || /(^|\.)google\.(com|uz|ru|com\.[a-z]{2}|co\.[a-z]{2})$/.test(h));
      } catch {
        return false;
      }
    };
    const mapsUrl = str(r.mapsUrl, 500);
    const writeUrl = str(r.writeUrl, 500);
    if (!okUrl(mapsUrl) || !okUrl(writeUrl)) return NextResponse.json({ error: "Havola Google'niki bo‘lishi kerak (https://g.page/…, https://maps.app.goo.gl/… yoki https://www.google.com/…)" }, { status: 400 });
    const rating = Math.round(Number(String(r.rating ?? "").replace(",", ".")) * 10) / 10;
    const count = Math.trunc(Number(r.count));
    if (!(rating >= 0 && rating <= 5)) return NextResponse.json({ error: "Baho 1 dan 5 gacha bo‘lishi kerak (masalan 5 yoki 4.8)" }, { status: 400 });
    if (!(count >= 0 && count < 1_000_000)) return NextResponse.json({ error: "Sharhlar sonini to‘g‘ri kiriting" }, { status: 400 });
    if (count > 0 && rating < 1) return NextResponse.json({ error: "Sharhlar bor bo‘lsa, bahoni ham kiriting (1–5)" }, { status: 400 });
    await mutate((db) => {
      db.settings.reviews = { mapsUrl, writeUrl, rating, count };
    });
  }
  return NextResponse.json({ ok: true });
}
