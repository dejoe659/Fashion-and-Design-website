import { neon } from "@neondatabase/serverless";

let client;
function getClient() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }
  client ??= neon(process.env.DATABASE_URL);
  return client;
}

export function sql(strings, ...values) {
  return getClient()(strings, ...values);
}

// Safe wrapper for public pages: returns fallback if the DB isn't configured yet
export async function safe(fn, fallback = []) {
  try {
    return await fn();
  } catch (e) {
    console.error("DB error:", e.message);
    return fallback;
  }
}

// Tables/columns added after the first release. Safe to run repeatedly.
const UPDATES = [
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS images (
     id SERIAL PRIMARY KEY,
     mime TEXT NOT NULL,
     data BYTEA NOT NULL,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS cancelled BOOLEAN NOT NULL DEFAULT false`,
  `CREATE TABLE IF NOT EXISTS password_resets (
     id SERIAL PRIMARY KEY,
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     token_hash TEXT NOT NULL UNIQUE,
     expires_at TIMESTAMPTZ NOT NULL,
     used BOOLEAN NOT NULL DEFAULT false,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS videos (
     id SERIAL PRIMARY KEY,
     title TEXT NOT NULL,
     description TEXT,
     url TEXT NOT NULL,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
];

let ready;
export function ensureSchema() {
  ready ??= (async () => {
    const c = getClient();
    for (const stmt of UPDATES) await c.query(stmt);
  })().catch((e) => {
    ready = undefined;
    throw e;
  });
  return ready;
}
