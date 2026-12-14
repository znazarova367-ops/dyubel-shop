/** Mijozning buyurtmalari ro'yxati brauzerda (shu qurilmada) saqlanadi */
export type SavedOrder = { id: string; token: string; number: number };

const KEY = "ws_orders_v1";

export function loadOrders(): SavedOrder[] {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.filter((x) => x && typeof x.id === "string" && typeof x.token === "string") : [];
  } catch {
    return [];
  }
}

export function rememberOrder(o: SavedOrder): void {
  try {
    const list = loadOrders().filter((x) => x.id !== o.id);
    list.unshift(o);
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    /* brauzer xotirasi yopiq bo'lishi mumkin */
  }
}
