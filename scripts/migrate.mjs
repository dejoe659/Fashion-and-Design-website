import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
  process.exit(1);
}
const sql = neon(url);
const schema = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8");
// split on semicolons that end a statement (schema has no semicolons inside strings)
const statements = schema.split(/;\s*\n/).map((s) => s.trim()).filter(Boolean);
for (const stmt of statements) {
  await sql.query(stmt);
}
console.log(`Done: ran ${statements.length} statements.`);
