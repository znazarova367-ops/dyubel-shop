import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { EMPTY_BANK, EMPTY_CARD, EMPTY_REVIEWS, type DB, type Product } from "./types";
import { randomBytes } from "crypto";
import { createSeed } from "./seed";

/**
 * Ma'lumotlar ombori. Ikki rejim:
 *  - DATABASE_URL berilgan bo'lsa — PostgreSQL (masalan, Neon bepul bazasi). Bepul xostinglar
 *    (Render free) diskni saqlamaydi, shuning uchun buyurtmalar va rasmlar bazada saqlanadi.
 *  - Aks holda — oddiy fayl (data/db.json va data/uploads), kompyuterda yoki VPS'da.
 */
import { pgRead, pgMutate, pgSaveFile, pgReadFile, usePg } from "./pg";
export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

let writeQueue: Promise<unknown> = Promise.resolve();

/** Eski db.json fayllarini yangi tuzilmaga moslaydi (yo'q maydonlarni qo'shadi) */
function normalize(db: Partial<DB>): DB {
  const d = db as DB;
  d.categories ??= [];
  d.products ??= [];
  d.orders ??= [];
  d.leads ??= [];
  d.media ??= [];
  d.testimonials ??= [];
  d.settings ??= { installVideoUrl: "", bank: { ...EMPTY_BANK }, card: { ...EMPTY_CARD }, reviews: { ...EMPTY_REVIEWS } };
  d.settings.installVideoUrl ??= "";
  d.settings.bank = { ...EMPTY_BANK, ...(d.settings.bank ?? {}) };
  d.settings.card = { ...EMPTY_CARD, ...(d.settings.card ?? {}) };
  d.settings.reviews = { ...EMPTY_REVIEWS, ...(d.settings.reviews ?? {}) };
  d.payments ??= [];
  d.botSessions ??= {};
  d.counters ??= { order: 1000 };
  for (const p of d.products) {
    p.piecePrice ??= null;
    p.packQty ??= null;
    p.wholesalePiecePrice ??= null;
  }
  for (const o of d.orders) {
    o.source ??= "site";
    o.token ??= newToken();
    o.paymentStatus ??= "unpaid";
    o.paidAt ??= null;
    o.telegramChatId ??= null;
    o.notifications ??= [];
  }
  return d;
}

export function newToken(): string {
  return randomBytes(9).toString("base64url");
}

async function readFile(): Promise<DB> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    return normalize(JSON.parse(raw) as Partial<DB>);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    const seed = createSeed();
    await writeFile(seed);
    return seed;
  }
}

async function writeFile(db: DB): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.${Date.now()}.${randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, DB_FILE);
}

/** Faqat o'qish uchun */
export async function readDB(): Promise<DB> {
  await writeQueue.catch(() => undefined);
  if (usePg()) return normalize(await pgRead(createSeed));
  return readFile();
}

/** Ketma-ket (navbat bilan) yozish: o'zgarishlar bir-birini bosib ketmaydi */
export function mutate<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  const run = writeQueue.then(async () => {
    if (usePg()) return pgMutate(createSeed, (raw) => fn(normalize(raw)));
    const db = await readFile();
    const result = await fn(db);
    await writeFile(db);
    return result;
  });
  writeQueue = run.catch(() => undefined);
  return run;
}

/* ---------- Yuklangan fayllar (rasm, PDF) ---------- */

export async function saveUpload(name: string, type: string, data: Buffer): Promise<void> {
  if (usePg()) return pgSaveFile(name, type, data);
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), data);
}

export async function readUpload(name: string): Promise<Buffer | null> {
  if (usePg()) return pgReadFile(name);
  try {
    return await fs.readFile(path.join(UPLOAD_DIR, name));
  } catch {
    return null;
  }
}

export async function getCategories() {
  const db = await readDB();
  return [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function sortProducts(list: Product[]): Product[] {
  return [...list].sort((a, b) => a.sortOrder - b.sortOrder || a.name.uz.localeCompare(b.name.uz));
}

export async function getProducts(): Promise<Product[]> {
  const db = await readDB();
  return sortProducts(db.products);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const db = await readDB();
  return db.products.find((p) => p.slug === slug);
}

export function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export async function getPublicContent() {
  const db = await readDB();
  const byOrder = <T extends { sortOrder: number; createdAt: string }>(a: T, b: T) =>
    a.sortOrder - b.sortOrder || a.createdAt.localeCompare(b.createdAt);
  return {
    photos: db.media.filter((m) => m.kind === "photo").sort(byOrder),
    certificates: db.media.filter((m) => m.kind === "certificate").sort(byOrder),
    partners: db.media.filter((m) => m.kind === "partner").sort(byOrder),
    testimonials: db.testimonials.filter((t) => t.published).sort(byOrder),
    settings: db.settings,
  };
}
