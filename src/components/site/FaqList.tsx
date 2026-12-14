import { PlusIcon } from "../Icons";

/** Savol-javob ro'yxati — native <details>, JavaScript'siz ishlaydi */
export function FaqList({ items, limit }: { items: { q: string; a: string }[]; limit?: number }) {
  const list = limit ? items.slice(0, limit) : items;
  return (
    <div className="flex flex-col divide-y divide-line rounded-[22px] shadow-[inset_0_0_0_1px_var(--color-line)] bg-white">
      {list.map((it, i) => (
        <details key={it.q} className="group" open={i === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-bold text-ink hover:text-brand-blue [&::-webkit-details-marker]:hidden">
            {it.q}
            <PlusIcon size={20} className="shrink-0 text-brand-blue transition-transform group-open:rotate-45" />
          </summary>
          <p className="px-5 pb-5 leading-relaxed text-muted">{it.a}</p>
        </details>
      ))}
    </div>
  );
}
