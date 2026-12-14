import { getCategories } from "@/lib/db";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function NewProduct() {
  const categories = await getCategories();
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-extrabold">Yangi mahsulot</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
