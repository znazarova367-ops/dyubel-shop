import { readDB } from "@/lib/db";
import { ContentManager } from "@/components/admin/ContentManager";

export const dynamic = "force-dynamic";

export default async function ContentPage() {
  const db = await readDB();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold">Kontent</h1>
        <p className="text-sm text-muted">Suratlar, sertifikatlar, hamkorlar va mijozlar fikri. Nomlarini o‘zgartirib, maydondan chiqsangiz — saqlanadi.</p>
      </div>
      <ContentManager media={db.media} testimonials={db.testimonials} />
    </div>
  );
}
