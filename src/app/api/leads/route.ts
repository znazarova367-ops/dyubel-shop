import { NextResponse } from "next/server";
import { mutate, newId } from "@/lib/db";
import { isLang, LEAD_TYPES, type Lead, type LeadType } from "@/lib/types";
import { normalizePhone, str } from "@/lib/validate";
import { escapeHtml, notifyTelegram } from "@/lib/notify";
import { allow } from "@/lib/rateLimit";

export const runtime = "nodejs";

const TITLES: Record<LeadType, string> = {
  dealer: "🤝 Dilerlik arizasi",
  contact: "✉️ Menejerga xabar",
  callback: "📞 Qayta qo‘ng‘iroq so‘rovi",
};

export async function POST(req: Request) {
  if (!allow(req, "lead", 10)) {
    return NextResponse.json({ error: "rate" }, { status: 429 });
  }
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  if (str(body.website)) return NextResponse.json({ ok: true });

  const type = (LEAD_TYPES as readonly string[]).includes(str(body.type)) ? (str(body.type) as LeadType) : "contact";
  const name = str(body.name, 100);
  const phone = normalizePhone(body.phone);
  if (!name) return NextResponse.json({ error: "name" }, { status: 400 });
  if (!phone) return NextResponse.json({ error: "phone" }, { status: 400 });

  const lead: Lead = {
    id: newId("lead"),
    createdAt: new Date().toISOString(),
    type,
    status: "new",
    lang: isLang(str(body.lang)) ? (str(body.lang) as "uz" | "ru") : "uz",
    name,
    phone,
    company: str(body.company, 150),
    city: str(body.city, 100),
    message: str(body.message, 2000),
  };

  try {
    await mutate((db) => {
      db.leads.unshift(lead);
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }

  await notifyTelegram(
    [
      `<b>${TITLES[type]}</b>`,
      `👤 ${escapeHtml(lead.name)}${lead.company ? `, ${escapeHtml(lead.company)}` : ""}`,
      `📞 ${escapeHtml(lead.phone)}`,
      lead.city ? `📍 ${escapeHtml(lead.city)}` : "",
      lead.message ? `💬 ${escapeHtml(lead.message)}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return NextResponse.json({ ok: true });
}
