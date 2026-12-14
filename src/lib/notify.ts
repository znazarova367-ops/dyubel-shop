import "server-only";

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function botToken(): string | null {
  return process.env.TELEGRAM_BOT_TOKEN || null;
}

/** Guruh supergroup'ga aylanganda Telegram yangi ID beradi: eski -> yangi */
const migrated = new Map<string, string>();
/** Haqiqiy (ko'chirilgan bo'lsa yangi) chat ID */
export function chatIdFix(id: number | string): string {
  return migrated.get(String(id)) ?? String(id);
}
/** Menejerlar guruhi ID'si (ko'chirilgan bo'lsa yangisi) */
export function groupChatId(): string | null {
  const g = process.env.TELEGRAM_CHAT_ID;
  return g ? chatIdFix(g) : null;
}
function rememberMigration(oldId: unknown, json: { parameters?: { migrate_to_chat_id?: number } } | null): string | null {
  const nid = json?.parameters?.migrate_to_chat_id;
  if (!nid || oldId === undefined) return null;
  migrated.set(String(oldId), String(nid));
  console.error(`!!! Telegram guruh supergroup'ga aylangan. Render'da TELEGRAM_CHAT_ID ni shunga almashtiring: ${nid}`);
  return String(nid);
}

/** Oxirgi muvaffaqiyatsiz Telegram chaqiruvining sababi (admin "sinov xabari" uchun) */
let lastError: string | null = null;
export function lastTelegramError(): string | null {
  return lastError;
}

/** Telegram xatosini oddiy tilga o'giradi */
export function explainTelegramError(desc: string | null): string {
  const d = (desc || "").toLowerCase();
  if (!d) return "Telegram javob bermadi (internet yoki token muammosi).";
  if (d.includes("chat not found")) return "Guruh topilmadi: TELEGRAM_CHAT_ID noto‘g‘ri yoki bot bu guruhda yo‘q.";
  if (d.includes("kicked") || d.includes("not a member")) return "Bot guruhdan chiqarib yuborilgan. Botni guruhga qayta qo‘shing.";
  if (d.includes("not enough rights") || d.includes("have no rights")) return "Botda guruhga yozish huquqi yo‘q. Guruh sozlamalarida botga yozishga ruxsat bering (yoki admin qiling).";
  if (d.includes("upgraded to a supergroup")) return "Guruh supergroup’ga aylangan. Render’da TELEGRAM_CHAT_ID ni Logs’dagi yangi ID’ga almashtiring.";
  if (d.includes("unauthorized")) return "Bot tokeni noto‘g‘ri (TELEGRAM_BOT_TOKEN).";
  return desc || "Noma’lum xato";
}

/** Telegram Bot API chaqiruvi. Token bo'lmasa null qaytaradi. */
export async function tgCall<T = unknown>(method: string, payload: Record<string, unknown>, retried = false): Promise<T | null> {
  const token = botToken();
  if (!token) return null;
  if (payload.chat_id !== undefined) payload = { ...payload, chat_id: chatIdFix(payload.chat_id as string) };
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    const json = (await res.json().catch(() => null)) as { ok: boolean; result: T; description?: string; parameters?: { migrate_to_chat_id?: number } } | null;
    if (!json?.ok) {
      if (!retried && rememberMigration(payload.chat_id, json)) return tgCall<T>(method, payload, true);
      console.error(`Telegram ${method} failed:`, res.status, json?.description);
      lastError = json?.description ?? `HTTP ${res.status}`;
      return null;
    }
    return json.result;
  } catch (err) {
    console.error(`Telegram ${method} error:`, err);
    lastError = err instanceof Error ? err.message : String(err);
    return null;
  }
}

/** Biror chatga HTML xabar yuboradi. Muvaffaqiyatli bo'lsa true. */
export async function sendTelegram(chatId: number | string, html: string, extra: Record<string, unknown> = {}): Promise<boolean> {
  const r = await tgCall("sendMessage", {
    chat_id: chatId,
    text: html,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    ...extra,
  });
  return r !== null;
}

/**
 * Menejerlar guruhiga xabar. TELEGRAM_BOT_TOKEN va TELEGRAM_CHAT_ID
 * berilmagan bo'lsa, jimgina o'tkazib yuboradi (buyurtma baribir bazada saqlanadi).
 */
export async function notifyTelegram(html: string): Promise<void> {
  const chatId = groupChatId();
  if (!chatId) return;
  await sendTelegram(chatId, html);
}

/** Faylni (chek rasmi yoki PDF) Telegram'ga yuboradi. Natija: yuborilgan xabar yoki null */
export async function tgSendFile(
  chatId: number | string,
  file: { data: Buffer; name: string; type: string },
  caption: string,
  replyMarkup?: Record<string, unknown>,
  retried = false,
): Promise<{ message_id: number } | null> {
  const token = botToken();
  if (!token) return null;
  chatId = chatIdFix(chatId);
  const isImg = file.type.startsWith("image/") && file.type !== "image/webp";
  const method = isImg ? "sendPhoto" : "sendDocument";
  const fd = new FormData();
  fd.append("chat_id", String(chatId));
  fd.append("caption", caption);
  fd.append("parse_mode", "HTML");
  if (replyMarkup) fd.append("reply_markup", JSON.stringify(replyMarkup));
  fd.append(isImg ? "photo" : "document", new Blob([new Uint8Array(file.data)], { type: file.type }), file.name);
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: "POST", body: fd, signal: AbortSignal.timeout(20000) });
    const json = (await res.json().catch(() => null)) as { ok: boolean; result: { message_id: number }; description?: string; parameters?: { migrate_to_chat_id?: number } } | null;
    if (!json?.ok) {
      if (!retried && rememberMigration(chatId, json)) return tgSendFile(chatId, file, caption, replyMarkup, true);
      console.error(`Telegram ${method} failed:`, res.status, json?.description);
      return null;
    }
    return json.result;
  } catch (err) {
    console.error(`Telegram ${method} error:`, err);
    return null;
  }
}
