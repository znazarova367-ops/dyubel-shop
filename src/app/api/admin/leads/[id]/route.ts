import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { mutate } from "@/lib/db";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  await mutate((db) => {
    const l = db.leads.find((x) => x.id === id);
    if (l && (body.status === "new" || body.status === "done")) l.status = body.status;
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await mutate((db) => {
    db.leads = db.leads.filter((l) => l.id !== id);
  });
  return NextResponse.json({ ok: true });
}
