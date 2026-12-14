import "server-only";

const hits = new Map<string, number[]>();

/** Oddiy xotiradagi cheklov: bitta IP dan oynada `limit` tadan ko'p so'rov bo'lsa — false */
export function allow(req: Request, key: string, limit = 10, windowMs = 10 * 60 * 1000): boolean {
  const ip = (req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "local").split(",")[0].trim();
  const id = `${key}:${ip}`;
  const now = Date.now();
  const list = (hits.get(id) || []).filter((t) => now - t < windowMs);
  if (list.length >= limit) {
    hits.set(id, list);
    return false;
  }
  list.push(now);
  hits.set(id, list);
  if (hits.size > 5000) hits.clear();
  return true;
}
