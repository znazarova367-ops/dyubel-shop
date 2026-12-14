import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { pingIndexNow, productPaths } from "@/lib/indexnow";
import { mutate } from "@/lib/db";
import { parseProductInput } from "@/lib/productInput";
import { bool, int } from "@/lib/validate";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });

/** To'liq tahrirlash */
export async function PUT(req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return unauthorized();
  const { id } = await params;
  const body = await req.json().catch(() => null);
  try {
    const product = await mutate((db) => {
      const idx = db.products.findIndex((p) => p.id === id);
      if (idx < 0) throw new Error("Mahsulot topilmadi");
      const parsed = parseProductInput(body, db, id);
      if (!parsed.ok) throw new Error(parsed.error);
      db.products[idx] = { ...db.products[idx], ...parsed.data, updatedAt: new Date().toISOString() };
      return db.products[idx];
    });
    void pingIndexNow(productPaths(product.slug));
    return NextResponse.json({ ok: true, product });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Xatolik" }, { status: 400 });
  }
}

/** Tezkor o'zgartirish: narx, ulgurji narx, mavjudlik, ommabop */
export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return unauthorized();
  const { id } = await params;
  const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  try {
    const product = await mutate((db) => {
      const p = db.products.find((x) => x.id === id);
      if (!p) throw new Error("Mahsulot topilmadi");
      if ("piecePrice" in body) {
        const v = int(body.piecePrice, { min: 0 });
        if (v === null) throw new Error("Narx noto‘g‘ri");
        p.piecePrice = v;
        if (p.packQty) p.price = v * p.packQty;
      }
      if ("price" in body && !p.packQty) {
        const v = int(body.price, { min: 0 });
        if (v === null) throw new Error("Narx noto‘g‘ri");
        p.price = v;
      }
      if ("wholesalePiecePrice" in body && p.packQty) {
        if (body.wholesalePiecePrice === null || body.wholesalePiecePrice === "") {
          p.wholesalePiecePrice = null;
          p.wholesalePrice = null;
          p.wholesaleMinQty = null;
        } else {
          const v = int(body.wholesalePiecePrice, { min: 0 });
          if (v === null) throw new Error("Chegirma narxi noto‘g‘ri");
          if (!p.wholesaleMinQty) throw new Error("Avval mahsulot sahifasida “… pachkadan boshlab” miqdorini kiriting");
          p.wholesalePiecePrice = v;
          p.wholesalePrice = v * p.packQty;
        }
      }
      if ("wholesalePrice" in body && !p.packQty) {
        if (body.wholesalePrice === null || body.wholesalePrice === "") p.wholesalePrice = null;
        else {
          const v = int(body.wholesalePrice, { min: 0 });
          if (v === null) throw new Error("Ulgurji narx noto‘g‘ri");
          p.wholesalePrice = v;
        }
      }
      if ("inStock" in body) p.inStock = bool(body.inStock);
      if ("featured" in body) p.featured = bool(body.featured);
      p.updatedAt = new Date().toISOString();
      return p;
    });
    void pingIndexNow(productPaths(product.slug));
    return NextResponse.json({ ok: true, product });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Xatolik" }, { status: 400 });
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return unauthorized();
  const { id } = await params;
  await mutate((db) => {
    db.products = db.products.filter((p) => p.id !== id);
  });
  return NextResponse.json({ ok: true });
}
