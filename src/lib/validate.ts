export function str(v: unknown, max = 500): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function int(v: unknown, { min = 0, max = 1_000_000_000 } = {}): number | null {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  if (!Number.isFinite(n)) return null;
  const r = Math.round(n);
  if (r < min || r > max) return null;
  return r;
}

/** Telefonni normallashtiradi: +998 XX XXX XX XX. Noto'g'ri bo'lsa null. */
export function normalizePhone(v: unknown): string | null {
  const digits = str(v, 40).replace(/\D/g, "");
  let d = digits;
  if (d.length === 9) d = `998${d}`;
  if (d.length < 9 || d.length > 15) return null;
  if (d.startsWith("998") && d.length === 12) {
    return `+998 ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10, 12)}`;
  }
  return `+${d}`;
}

export function isValidPhoneInput(v: string): boolean {
  return normalizePhone(v) !== null;
}

export function bool(v: unknown): boolean {
  return v === true || v === "true" || v === "on" || v === 1;
}
