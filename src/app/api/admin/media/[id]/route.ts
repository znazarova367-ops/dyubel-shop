import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { mutate } from "@/lib/db";
import { int, str } from "@/lib/validate";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const b = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const item = await mutate((db) => {
    const m = db.media.find((x) => x.id === id);
    if (!m) return null;
    if (b.title && typeof b.title === "object") {
      const t = b.title as Record<string, unknown>;
      m.title = { uz: str(t.uz, 200), ru: str(t.ru, 200) };
    }
    if ("sortOrder" in b) m.sortOrder = int(b.sortOrder, { min: -100000, max: 100000 }) ?? m.sortOrder;
    return m;
  });
  if (!item) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  return NextResponse.json({ ok: true, item });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await mutate((db) => {
    db.media = db.media.filter((m) => m.id !== id);
  });
  return NextResponse.json({ ok: true });
}
