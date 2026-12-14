import type { DB, FiscalPart, Product, ProductSpec } from "./types";
import { bool, int, str } from "./validate";
import { slugify } from "./format";

type Result = { ok: true; data: Omit<Product, "id" | "createdAt" | "updatedAt"> } | { ok: false; error: string };

function l10n(v: unknown, max: number) {
  const o = (v ?? {}) as Record<string, unknown>;
  return { uz: str(o.uz, max), ru: str(o.ru, max) };
}

const IMAGE_RE = /^\/images\/[A-Za-z0-9._-]+\.(png|jpe?g|webp|svg)$|^\/api\/uploads\/[a-z0-9_-]+\.(png|jpe?g|webp)$|^https:\/\/[^\s"']+\.(png|jpe?g|webp)$/i;

export function parseProductInput(body: unknown, db: DB, currentId?: string): Result {
  const b = (body ?? {}) as Record<string, unknown>;
  const name = l10n(b.name, 200);
  if (!name.uz || !name.ru) return { ok: false, error: "Nomi (uz va ru) majburiy" };

  const categoryId = str(b.categoryId, 100);
  if (!db.categories.some((c) => c.id === categoryId)) return { ok: false, error: "Bo‘lim noto‘g‘ri" };

  const packQty = b.packQty === "" || b.packQty == null ? null : int(b.packQty, { min: 1, max: 1_000_000 });
  const piecePrice = b.piecePrice === "" || b.piecePrice == null ? null : int(b.piecePrice, { min: 0 });
  let price = int(b.price, { min: 0 });
  if (packQty !== null) {
    if (piecePrice === null) return { ok: false, error: "Pachkali mahsulot uchun 1 dona narxini kiriting" };
    price = piecePrice * packQty;
  }
  if (price === null) return { ok: false, error: "Narx noto‘g‘ri" };

  // Hajm chegirmasi. Pachkali mahsulotda chegirmali 1 dona narxi kiritiladi, pachka narxi hisoblanadi.
  const wholesalePiecePrice =
    packQty !== null && !(b.wholesalePiecePrice === "" || b.wholesalePiecePrice == null) ? int(b.wholesalePiecePrice, { min: 0 }) : null;
  let wholesalePrice = b.wholesalePrice === "" || b.wholesalePrice == null ? null : int(b.wholesalePrice, { min: 0 });
  if (packQty !== null) wholesalePrice = wholesalePiecePrice !== null ? wholesalePiecePrice * packQty : null;
  const wholesaleMinQty = b.wholesaleMinQty === "" || b.wholesaleMinQty == null ? null : int(b.wholesaleMinQty, { min: 1 });
  if ((wholesalePrice === null) !== (wholesaleMinQty === null)) {
    return { ok: false, error: "Chegirma narxi va “… dan boshlab” miqdori birga to‘ldirilishi kerak" };
  }
  if (wholesalePrice !== null && wholesalePrice >= price) {
    return { ok: false, error: "Chegirma narxi oddiy narxdan past bo‘lishi kerak" };
  }

  const slug = slugify(str(b.slug, 120) || name.uz);
  if (!slug) return { ok: false, error: "Slug noto‘g‘ri" };
  if (db.products.some((p) => p.slug === slug && p.id !== currentId)) {
    return { ok: false, error: "Bu slug band. Boshqasini kiriting." };
  }

  const specsRaw = Array.isArray(b.specs) ? b.specs : [];
  const specs: ProductSpec[] = specsRaw
    .slice(0, 30)
    .map((s) => {
      const o = (s ?? {}) as Record<string, unknown>;
      const value = typeof o.value === "string" ? { uz: str(o.value, 200), ru: str(o.value, 200) } : l10n(o.value, 200);
      return { label: l10n(o.label, 100), value: { uz: value.uz || value.ru, ru: value.ru || value.uz } };
    })
    .filter((s) => (s.label.uz || s.label.ru) && (s.value.uz || s.value.ru));

  const images = (Array.isArray(b.images) ? b.images : [])
    .map((x) => str(x, 500))
    .filter((x) => IMAGE_RE.test(x))
    .slice(0, 12);

  const unit = l10n(b.unit, 30);

  // Chekdagi qatorlar (pachkadagi alohida tovarlar). To'liq to'ldirilmagan qatorlar hisobga olinmaydi
  const fiscalParts: FiscalPart[] = (Array.isArray(b.fiscalParts) ? b.fiscalParts : [])
    .slice(0, 5)
    .map((x) => {
      const o = (x ?? {}) as Record<string, unknown>;
      return {
        name: str(o.name, 60),
        ikpu: codeStr(o.ikpu) ?? "",
        packageCode: codeStr(o.packageCode) ?? "",
        // "600 so'm" yoki "600 сум" yozilsa ham faqat raqam olinadi
        piecePrice: int(String(o.piecePrice ?? "").replace(/\D/g, ""), { min: 0, max: 100_000_000 }) ?? 0,
      };
    })
    .filter((x) => x.name || x.ikpu || x.packageCode || x.piecePrice);
  for (const [i, x] of fiscalParts.entries()) {
    const row = `Chekdagi ${i + 1}-qator`;
    if (!x.name) return { ok: false, error: `${row}: nomi yozilmagan` };
    if (x.ikpu.length !== 17) {
      return { ok: false, error: `${row}: MXIK kodi ${x.ikpu.length} xonali bo‘lib qolgan (${x.ikpu || "bo‘sh"}), 17 xonali bo‘lishi kerak` };
    }
    if (!x.packageCode) return { ok: false, error: `${row}: qadoq kodi yozilmagan` };
    if (x.piecePrice <= 0) return { ok: false, error: `${row}: 1 dona narxi yozilmagan (faqat raqam, masalan 600)` };
  }
  if (fiscalParts.length && packQty !== null && piecePrice !== null) {
    const sum = fiscalParts.reduce((s, x) => s + x.piecePrice, 0);
    if (sum !== piecePrice) {
      return { ok: false, error: `Chekdagi qatorlarning 1 dona narxlari yig‘indisi (${sum}) mahsulotning 1 dona narxiga (${piecePrice}) teng bo‘lishi kerak` };
    }
  }

  return {
    ok: true,
    data: {
      slug,
      sku: str(b.sku, 60),
      categoryId,
      name,
      description: l10n(b.description, 5000),
      unit: { uz: unit.uz || "dona", ru: unit.ru || "шт" },
      size: str(b.size, 60),
      price,
      piecePrice: packQty !== null ? piecePrice : null,
      packQty,
      wholesalePrice,
      wholesalePiecePrice,
      wholesaleMinQty,
      ikpu: codeStr(b.ikpu),
      packageCode: codeStr(b.packageCode),
      fiscalParts: fiscalParts.length ? fiscalParts : null,
      specs,
      images,
      inStock: bool(b.inStock),
      featured: bool(b.featured),
      sortOrder: int(b.sortOrder, { min: -100000, max: 100000 }) ?? 0,
    },
  };
}

/** Faqat raqamlardan iborat kod (MXIK, qadoq kodi). Bo'sh bo'lsa null */
function codeStr(v: unknown): string | null {
  const d = String(v ?? "").replace(/\D/g, "").slice(0, 20);
  return d || null;
}
