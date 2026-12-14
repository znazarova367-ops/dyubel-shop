import "server-only";

/**
 * SMS yuborish — Eskiz.uz orqali (ixtiyoriy).
 * .env: ESKIZ_EMAIL, ESKIZ_PASSWORD, ESKIZ_FROM (odatda "4546").
 * Eslatma: Eskiz'da xabar matni shabloni oldindan tasdiqlangan bo'lishi kerak.
 */
let cached: { token: string; at: number } | null = null;

export function smsEnabled(): boolean {
  return !!(process.env.ESKIZ_EMAIL && process.env.ESKIZ_PASSWORD);
}

async function token(): Promise<string | null> {
  if (cached && Date.now() - cached.at < 20 * 24 * 3600 * 1000) return cached.token;
  const fd = new FormData();
  fd.append("email", process.env.ESKIZ_EMAIL || "");
  fd.append("password", process.env.ESKIZ_PASSWORD || "");
  const res = await fetch("https://notify.eskiz.uz/api/auth/login", { method: "POST", body: fd, signal: AbortSignal.timeout(8000) });
  const json = (await res.json().catch(() => null)) as { data?: { token?: string } } | null;
  const t = json?.data?.token;
  if (!t) return null;
  cached = { token: t, at: Date.now() };
  return t;
}

/** phone: "+998 90 123 45 67" ko'rinishida. Muvaffaqiyatli bo'lsa true. */
export async function sendSms(phone: string, message: string): Promise<boolean> {
  if (!smsEnabled()) return false;
  const digits = phone.replace(/\D/g, "");
  if (!/^998\d{9}$/.test(digits)) return false;
  try {
    const t = await token();
    if (!t) return false;
    const fd = new FormData();
    fd.append("mobile_phone", digits);
    fd.append("message", message);
    fd.append("from", process.env.ESKIZ_FROM || "4546");
    const res = await fetch("https://notify.eskiz.uz/api/message/sms/send", {
      method: "POST",
      headers: { Authorization: `Bearer ${t}` },
      body: fd,
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 401) cached = null;
    return res.ok;
  } catch (err) {
    console.error("SMS error:", err);
    return false;
  }
}
