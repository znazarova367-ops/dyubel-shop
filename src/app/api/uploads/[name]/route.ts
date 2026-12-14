import path from "path";
import { readUpload } from "@/lib/db";
import { isAdmin } from "@/lib/auth";

export const runtime = "nodejs";

const TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
};

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[a-z0-9_-]+\.(png|jpe?g|webp|pdf)$/i.test(name)) {
    return new Response("Not found", { status: 404 });
  }
  // To'lov cheklari faqat admin uchun
  const isReceipt = name.startsWith("rc_");
  if (isReceipt && !(await isAdmin())) return new Response("Not found", { status: 404 });
  try {
    const file = await readUpload(name);
    if (!file) return new Response("Not found", { status: 404 });
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": TYPES[path.extname(name).toLowerCase()] || "application/octet-stream",
        "Cache-Control": isReceipt ? "private, no-store" : "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
