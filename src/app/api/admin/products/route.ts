import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { pingIndexNow, productPaths } from "@/lib/indexnow";
import { mutate, newId } from "@/lib/db";
import { parseProductInput } from "@/lib/productInput";
import type { Product } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  try {
    const product = await mutate((db) => {
      const parsed = parseProductInput(body, db);
      if (!parsed.ok) throw new Error(parsed.error);
      const now = new Date().toISOString();
      const p: Product = { id: newId("prd"), ...parsed.data, createdAt: now, updatedAt: now };
      db.products.push(p);
      return p;
    });
    void pingIndexNow(productPaths(product.slug));
    return NextResponse.json({ ok: true, product });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Xatolik" }, { status: 400 });
  }
}
