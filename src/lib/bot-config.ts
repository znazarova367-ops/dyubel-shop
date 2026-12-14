/**
 * Telegram bot username (masalan, "woolstone_bot") — .env: TELEGRAM_BOT_USERNAME.
 * Bo'lmasa, "buyurtmani kuzatish" tugmasi ko'rinmaydi.
 */
export function botUsername(): string | null {
  return (process.env.TELEGRAM_BOT_USERNAME || "").replace(/^@/, "") || null;
}

export function botStartLink(payload?: string): string | null {
  const u = botUsername();
  if (!u) return null;
  return payload ? `https://t.me/${u}?start=${encodeURIComponent(payload)}` : `https://t.me/${u}`;
}
