import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { handleUpdate, type TgUpdate } from "@/lib/bot";

export const runtime = "nodejs";

/** Telegram shu manzilga yangilanishlarni yuboradi. Maxfiy kalit bilan himoyalangan. */
export async function POST(req: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET || "";
  const got = req.headers.get("x-telegram-bot-api-secret-token") || "";
  const a = Buffer.from(got);
  const b = Buffer.from(secret);
  if (!secret || a.length !== b.length || !timingSafeEqual(a, b)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  try {
    const update = (await req.json()) as TgUpdate;
    await handleUpdate(update);
  } catch (err) {
    console.error("Bot update error:", err);
  }
  // Telegram qayta yubormasligi uchun har doim 200
  return NextResponse.json({ ok: true });
}
