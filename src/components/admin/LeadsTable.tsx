"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LEAD_TYPES, type Lead, type LeadType } from "@/lib/types";
import { formatDate } from "@/lib/format";
import { LEAD_LABEL } from "./status";
import { CheckIcon, PhoneIcon, TrashIcon } from "../Icons";

export function LeadsTable({ leads }: { leads: Lead[] }) {
  const router = useRouter();
  const [type, setType] = useState<LeadType | "">("");
  const [busy, setBusy] = useState<string | null>(null);
  const list = leads.filter((l) => !type || l.type === type);

  async function setStatus(l: Lead, status: "new" | "done") {
    setBusy(l.id);
    await fetch(`/api/admin/leads/${l.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setBusy(null);
    router.refresh();
  }

  async function remove(l: Lead) {
    if (!confirm("Ariza o‘chirilsinmi?")) return;
    setBusy(l.id);
    await fetch(`/api/admin/leads/${l.id}`, { method: "DELETE" });
    setBusy(null);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-1 overflow-x-auto" role="group" aria-label="Turi bo‘yicha">
        {(["", ...LEAD_TYPES] as const).map((t) => (
          <button
            key={t || "all"}
            type="button"
            onClick={() => setType(t)}
            aria-pressed={type === t}
            className={`h-11 shrink-0 rounded-lg px-4 text-sm font-bold ${type === t ? "bg-brand-blue text-white" : "border border-line bg-white text-ink"}`}
          >
            {t ? LEAD_LABEL[t] : "Barchasi"} ({t ? leads.filter((l) => l.type === t).length : leads.length})
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white p-10 text-center text-muted">Arizalar yo‘q</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {list.map((l) => (
            <li key={l.id} className={`rounded-2xl border bg-white p-5 ${l.status === "new" ? "border-brand-red-600/40" : "border-line opacity-80"}`}>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${l.type === "dealer" ? "bg-brand-blue text-white" : "bg-brand-blue-50 text-brand-blue"}`}>
                  {LEAD_LABEL[l.type]}
                </span>
                {l.status === "new" && <span className="rounded-full bg-brand-red-600 px-2.5 py-1 text-xs font-bold text-white">Yangi</span>}
                <span className="font-bold">{l.name}</span>
                <a href={`tel:${l.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1 font-bold text-brand-blue">
                  <PhoneIcon size={14} /> {l.phone}
                </a>
                <span className="text-sm text-muted">{formatDate(l.createdAt)} · {l.lang.toUpperCase()}</span>
                <div className="ml-auto flex gap-1">
                  <button
                    type="button"
                    disabled={busy === l.id}
                    onClick={() => setStatus(l, l.status === "new" ? "done" : "new")}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-semibold hover:bg-brand-blue-50"
                  >
                    <CheckIcon size={16} /> {l.status === "new" ? "Bajarildi" : "Yangi deb belgilash"}
                  </button>
                  <button type="button" disabled={busy === l.id} onClick={() => remove(l)} className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-brand-red-50 hover:text-brand-red-600" aria-label="O‘chirish">
                    <TrashIcon size={16} />
                  </button>
                </div>
              </div>
              {(l.company || l.city || l.message) && (
                <div className="mt-3 flex flex-col gap-1 text-sm">
                  {(l.company || l.city) && <p className="text-muted">{[l.company, l.city].filter(Boolean).join(" · ")}</p>}
                  {l.message && <p className="whitespace-pre-line">{l.message}</p>}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
