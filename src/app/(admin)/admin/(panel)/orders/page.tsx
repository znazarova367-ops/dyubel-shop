import { readDB } from "@/lib/db";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";
import { OrdersTable } from "@/components/admin/OrdersTable";

export const dynamic = "force-dynamic";

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const sp = await searchParams;
  const db = await readDB();
  const initial = (ORDER_STATUSES as readonly string[]).includes(sp.status || "") ? (sp.status as OrderStatus) : "";
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-extrabold">Buyurtmalar</h1>
      <OrdersTable orders={db.orders} initialStatus={initial} />
    </div>
  );
}
