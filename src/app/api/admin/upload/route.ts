import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { isAdmin } from "@/lib/auth";
import { saveUpload } from "@/lib/db";

export const runtime = "nodejs";

const EXT: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};
const MAX = 5 * 1024 * 1024;
const MAX_PDF = 15 * 1024 * 1024;

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") return NextResponse.json({ error: "Fayl tanlanmagan" }, { status: 400 });
  const ext = EXT[file.type];
  if (!ext) return NextResponse.json({ error: "Faqat PNG, JPG, WEBP yoki PDF" }, { status: 400 });
  const limit = ext === ".pdf" ? MAX_PDF : MAX;
  if (file.size > limit) return NextResponse.json({ error: `Fayl ${limit / 1024 / 1024} MB dan katta` }, { status: 400 });

  const name = `${randomUUID()}${ext}`;
  await saveUpload(name, file.type, Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ ok: true, url: `/api/uploads/${name}`, isPdf: ext === ".pdf" });
}
