import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { mutate, newId } from "@/lib/db";
import type { Testimonial } from "@/lib/types";
import { bool, str } from "@/lib/validate";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const name = str(b.name, 100);
  const text = str(b.text, 1500);
  if (!name || !text) return NextResponse.json({ error: "Ism va fikr matni majburiy" }, { status: 400 });
  const item = await mutate((db) => {
    const t: Testimonial = {
      id: newId("rev"),
      name,
      company: str(b.company, 150),
      text,
      published: bool(b.published),
      sortOrder: db.testimonials.length + 1,
      createdAt: new Date().toISOString(),
    };
    db.testimonials.push(t);
    return t;
  });
  return NextResponse.json({ ok: true, item });
}
