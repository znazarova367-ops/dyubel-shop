import { readDB } from "@/lib/db";
import { LeadsTable } from "@/components/admin/LeadsTable";

export const dynamic = "force-dynamic";

export default async function AdminLeads() {
  const db = await readDB();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold">Arizalar</h1>
        <p className="text-sm text-muted">Dilerlik arizalari, menejerga xabarlar va qayta qo‘ng‘iroq so‘rovlari.</p>
      </div>
      <LeadsTable leads={db.leads} />
    </div>
  );
}
