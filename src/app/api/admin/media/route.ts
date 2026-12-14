import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { mutate, newId } from "@/lib/db";
import { MEDIA_KINDS, type MediaItem, type MediaKind } from "@/lib/types";
import { bool, int, str } from "@/lib/validate";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const kind = str(b.kind) as MediaKind;
  if (!(MEDIA_KINDS as readonly string[]).includes(kind)) return NextResponse.json({ error: "Turi noto‘g‘ri" }, { status: 400 });
  const url = str(b.url, 300);
  if (!/^\/api\/uploads\/[a-z0-9_-]+\.(png|jpe?g|webp|pdf)$/i.test(url)) return NextResponse.json({ error: "Fayl noto‘g‘ri" }, { status: 400 });
  const t = (b.title ?? {}) as Record<string, unknown>;
  const item = await mutate((db) => {
    const m: MediaItem = {
      id: newId("med"),
      kind,
      title: { uz: str(t.uz, 200), ru: str(t.ru, 200) },
      url,
      isPdf: bool(b.isPdf) || url.toLowerCase().endsWith(".pdf"),
      sortOrder: int(b.sortOrder, { min: -100000, max: 100000 }) ?? db.media.filter((x) => x.kind === kind).length + 1,
      createdAt: new Date().toISOString(),
    };
    db.media.push(m);
    return m;
  });
  return NextResponse.json({ ok: true, item });
}
