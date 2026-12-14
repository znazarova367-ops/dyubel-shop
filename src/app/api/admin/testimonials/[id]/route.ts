import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { mutate } from "@/lib/db";
import { bool, str } from "@/lib/validate";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const b = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const item = await mutate((db) => {
    const t = db.testimonials.find((x) => x.id === id);
    if (!t) return null;
    if ("published" in b) t.published = bool(b.published);
    if ("text" in b) t.text = str(b.text, 1500) || t.text;
    if ("name" in b) t.name = str(b.name, 100) || t.name;
    if ("company" in b) t.company = str(b.company, 150);
    return t;
  });
  if (!item) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  return NextResponse.json({ ok: true, item });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await mutate((db) => {
    db.testimonials = db.testimonials.filter((t) => t.id !== id);
  });
  return NextResponse.json({ ok: true });
}
