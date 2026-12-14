import Link from "next/link";
import { getCategories, getProducts } from "@/lib/db";
import { ui } from "@/lib/ui";
import { ProductsTable } from "@/components/admin/ProductsTable";
import { PlusIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

export default async function AdminProducts() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Mahsulotlar</h1>
          <p className="text-sm text-muted">Narxni jadvalda o‘zgartirib, Enter bosing yoki maydondan chiqing — darhol saqlanadi.</p>
        </div>
        <Link href="/admin/products/new" className={ui.btnPrimary}>
          <PlusIcon size={18} /> Yangi mahsulot
        </Link>
      </div>
      <ProductsTable products={products} categories={categories} />
    </div>
  );
}
