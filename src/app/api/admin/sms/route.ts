import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { sendSms, smsEnabled } from "@/lib/sms";
import { normalizePhone } from "@/lib/validate";

export const runtime = "nodejs";

/** Sinov SMS: admin o'z raqamiga yuborib tekshiradi */
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!smsEnabled()) return NextResponse.json({ error: "Eskiz ulanmagan: Render’da ESKIZ_EMAIL va ESKIZ_PASSWORD ni kiriting" }, { status: 400 });
  const b = ((await req.json().catch(() => null)) ?? {}) as { phone?: string };
  const phone = normalizePhone(b.phone);
  if (!phone) return NextResponse.json({ error: "Telefon raqami noto‘g‘ri" }, { status: 400 });
  const ok = await sendSms(phone, "Woolstone: sinov xabari. SMS xabarnoma ishlayapti.");
  return ok
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ error: "Eskiz SMS’ni qabul qilmadi. Login/parolni, balansni va shablon tasdiqlanganini tekshiring." }, { status: 502 });
}
