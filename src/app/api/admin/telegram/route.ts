import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { botToken, tgCall, sendTelegram, groupChatId, lastTelegramError, explainTelegramError } from "@/lib/notify";
import { SITE_URL } from "@/lib/config";

export const runtime = "nodejs";

/** Bot holati: token, username, webhook */
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!botToken()) return NextResponse.json({ ok: true, token: false });
  const me = await tgCall<{ username: string }>("getMe", {});
  const hook = await tgCall<{ url: string; pending_update_count: number; last_error_message?: string }>("getWebhookInfo", {});
  return NextResponse.json({
    ok: true,
    token: true,
    username: me?.username ?? null,
    webhookUrl: hook?.url ?? "",
    expectedUrl: `${SITE_URL}/api/telegram/webhook`,
    lastError: hook?.last_error_message ?? null,
    secret: !!process.env.TELEGRAM_WEBHOOK_SECRET,
  });
}

/** action: "setup" — webhook va buyruqlarni o'rnatadi; "test" — guruhga sinov xabari */
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = ((await req.json().catch(() => null)) ?? {}) as { action?: string };
  if (!botToken()) return NextResponse.json({ error: ".env da TELEGRAM_BOT_TOKEN yo‘q" }, { status: 400 });

  if (body.action === "test") {
    if (!process.env.TELEGRAM_CHAT_ID) return NextResponse.json({ error: ".env da TELEGRAM_CHAT_ID yo‘q" }, { status: 400 });
    const chat = groupChatId()!;
    const sent = await sendTelegram(chat, "✅ Woolstone sayti: sinov xabari. Buyurtmalar shu guruhga keladi.");
    if (!sent) {
      const raw = lastTelegramError();
      return NextResponse.json(
        { error: `Guruhga yuborilmadi. ${explainTelegramError(raw)} (Telegram javobi: ${raw ?? "—"}; TELEGRAM_CHAT_ID: ${chat})` },
        { status: 400 },
      );
    }
    return NextResponse.json({ ok: true });
  }

  if (!process.env.TELEGRAM_WEBHOOK_SECRET) {
    return NextResponse.json({ error: ".env da TELEGRAM_WEBHOOK_SECRET yo‘q" }, { status: 400 });
  }
  if (!SITE_URL.startsWith("https://")) {
    return NextResponse.json({ error: "Webhook uchun sayt https manzilda internetda bo‘lishi kerak (NEXT_PUBLIC_SITE_URL)" }, { status: 400 });
  }
  const ok = await tgCall("setWebhook", {
    url: `${SITE_URL}/api/telegram/webhook`,
    secret_token: process.env.TELEGRAM_WEBHOOK_SECRET,
    allowed_updates: ["message", "callback_query"],
    drop_pending_updates: true,
  });
  if (ok === null) return NextResponse.json({ error: "Telegram webhookni qabul qilmadi. Sayt manzili ochilishini tekshiring." }, { status: 400 });
  await tgCall("setMyCommands", {
    commands: [
      { command: "start", description: "Bosh menyu / Главное меню" },
      { command: "order", description: "Buyurtma berish / Сделать заказ" },
      { command: "prices", description: "Narxlar / Цены" },
      { command: "cancel", description: "Bekor qilish / Отмена" },
    ],
  });
  return NextResponse.json({ ok: true });
}
