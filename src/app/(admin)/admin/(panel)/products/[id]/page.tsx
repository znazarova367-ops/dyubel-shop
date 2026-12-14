import { notFound } from "next/navigation";
import Link from "next/link";
import { getCategories, readDB } from "@/lib/db";
import { ProductForm } from "@/components/admin/ProductForm";
import { ExternalIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [db, categories] = await Promise.all([readDB(), getCategories()]);
  const product = db.products.find((p) => p.id === id);
  if (!product) notFound();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">{product.name.uz}</h1>
        <Link href={`/uz/product/${product.slug}`} target="_blank" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-blue">
          Saytda ko‘rish <ExternalIcon size={16} />
        </Link>
      </div>
      <ProductForm categories={categories} product={product} />
    </div>
  );
}
