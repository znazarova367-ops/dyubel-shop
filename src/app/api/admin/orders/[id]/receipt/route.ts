import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { clickReceiptUrl } from "@/lib/clickFiscal";

export const runtime = "nodejs";

/** Admin: buyurtmaning soliq chekini ochish (kerak bo'lsa havolani Click'dan yangilab oladi) */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const url = await clickReceiptUrl(id);
  if (!url) return new NextResponse("Chek havolasi hali tayyor emas. Bir necha daqiqadan keyin qayta urinib ko‘ring.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  return NextResponse.redirect(url);
}
