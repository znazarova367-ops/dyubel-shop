import { readDB } from "@/lib/db";
import { SITE_URL } from "@/lib/config";
import { clickEnabled, paymeEnabled } from "@/lib/payments";
import { smsEnabled } from "@/lib/sms";
import { botUsername } from "@/lib/bot-config";
import { SettingsPanel } from "@/components/admin/SettingsPanel";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const db = await readDB();
  const env = {
    siteUrl: SITE_URL,
    botToken: !!process.env.TELEGRAM_BOT_TOKEN,
    groupChat: !!process.env.TELEGRAM_CHAT_ID,
    botUsername: botUsername(),
    webhookSecret: !!process.env.TELEGRAM_WEBHOOK_SECRET,
    click: clickEnabled(),
    clickFiscal: clickEnabled() && !!process.env.CLICK_MERCHANT_USER_ID,
    payme: paymeEnabled(),
    paymeTest: process.env.PAYME_TEST === "1",
    sms: smsEnabled(),
  };
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold">Sozlamalar</h1>
        <p className="text-sm text-muted">Kalitlar xavfsizlik uchun faqat serverdagi .env faylida saqlanadi — bu yerda faqat holati ko‘rinadi.</p>
      </div>
      <SettingsPanel env={env} installVideoUrl={db.settings.installVideoUrl} bank={db.settings.bank} card={db.settings.card} reviews={db.settings.reviews} />
    </div>
  );
}
