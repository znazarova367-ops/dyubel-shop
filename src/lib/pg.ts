import "server-only";
import { Pool } from "pg";
import type { DB } from "./types";

/**
 * PostgreSQL ombori: butun ma'lumot bitta JSON qatorda (kichik do'kon uchun yetarli),
 * fayllar alohida jadvalda. Yozishda qator qulflanadi (SELECT ... FOR UPDATE),
 * shuning uchun bir vaqtdagi buyurtmalar bir-birini bosib ketmaydi.
 */
let pool: Pool | null = null;
let ready: Promise<void> | null = null;

export function usePg(): boolean {
  return !!process.env.DATABASE_URL;
}

function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      // sslmode parametri olib tashlanadi (ssl pastda alohida beriladi) — ortiqcha ogohlantirishsiz
      connectionString: (process.env.DATABASE_URL || "").replace(/([?&])sslmode=[^&]*&?/, "$1").replace(/[?&]$/, ""),
      ssl: process.env.DATABASE_URL?.includes("localhost") ? false : { rejectUnauthorized: false },
      max: 4,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 20_000,
    });
    pool.on("error", (err) => console.error("Postgres pool error:", err.message));
  }
  return pool;
}

async function ensure(seed: () => DB): Promise<void> {
  if (!ready) {
    ready = (async () => {
      const p = getPool();
      await p.query(`CREATE TABLE IF NOT EXISTS ws_store (k TEXT PRIMARY KEY, v JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
      await p.query(`CREATE TABLE IF NOT EXISTS ws_files (name TEXT PRIMARY KEY, type TEXT NOT NULL, data BYTEA NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
      await p.query(`INSERT INTO ws_store (k, v) VALUES ('db', $1::jsonb) ON CONFLICT (k) DO NOTHING`, [JSON.stringify(seed())]);
    })().catch((err) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}

export async function pgRead(seed: () => DB): Promise<DB> {
  await ensure(seed);
  const r = await getPool().query(`SELECT v FROM ws_store WHERE k = 'db'`);
  return r.rows[0].v as DB;
}

export async function pgMutate<T>(seed: () => DB, fn: (db: DB) => T | Promise<T>): Promise<T> {
  await ensure(seed);
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const r = await client.query(`SELECT v FROM ws_store WHERE k = 'db' FOR UPDATE`);
    const db = r.rows[0].v as DB;
    const result = await fn(db);
    await client.query(`UPDATE ws_store SET v = $1::jsonb, updated_at = now() WHERE k = 'db'`, [JSON.stringify(db)]);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

export async function pgSaveFile(name: string, type: string, data: Buffer): Promise<void> {
  await getPool().query(
    `INSERT INTO ws_files (name, type, data) VALUES ($1, $2, $3) ON CONFLICT (name) DO UPDATE SET type = EXCLUDED.type, data = EXCLUDED.data`,
    [name, type, data],
  );
}

export async function pgReadFile(name: string): Promise<Buffer | null> {
  const r = await getPool().query(`SELECT data FROM ws_files WHERE name = $1`, [name]);
  return r.rows[0]?.data ?? null;
}

/** Qo'shimcha kalit (masalan, "stats") uchun alohida qator: o'qish */
export async function pgReadKey<T>(k: string, seed: () => DB, init: () => T): Promise<T> {
  await ensure(seed);
  const r = await getPool().query(`SELECT v FROM ws_store WHERE k = $1`, [k]);
  return (r.rows[0]?.v as T) ?? init();
}

/** Qo'shimcha kalit uchun qulflab yozish */
export async function pgMutateKey<T>(k: string, seed: () => DB, init: () => T, fn: (v: T) => void): Promise<void> {
  await ensure(seed);
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query(`INSERT INTO ws_store (k, v) VALUES ($1, $2::jsonb) ON CONFLICT (k) DO NOTHING`, [k, JSON.stringify(init())]);
    const r = await client.query(`SELECT v FROM ws_store WHERE k = $1 FOR UPDATE`, [k]);
    const v = r.rows[0].v as T;
    fn(v);
    await client.query(`UPDATE ws_store SET v = $2::jsonb, updated_at = now() WHERE k = $1`, [k, JSON.stringify(v)]);
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}
