import { neon } from "@neondatabase/serverless";

let client;
export function sql(strings, ...values) {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }
  client ??= neon(process.env.DATABASE_URL);
  return client(strings, ...values);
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
