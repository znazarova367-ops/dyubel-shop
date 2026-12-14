import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const db = await readDB();
  const newOrders = db.orders.filter((o) => o.status === "new").length;
  const newLeads = db.leads.filter((l) => l.status === "new").length;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <AdminNav newOrders={newOrders} newLeads={newLeads} />
      <main className="min-w-0 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
    </div>
  );
}
