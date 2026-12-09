import { sql, ensureSchema } from "@/lib/db";

export async function GET(_req, { params }) {
  const { id } = await params;
  const n = parseInt(id, 10);
  if (!n) return new Response("Not found", { status: 404 });
  try {
    await ensureSchema();
    const rows = await sql`SELECT mime, encode(data, 'base64') AS b64 FROM images WHERE id = ${n}`;
    if (!rows[0]) return new Response("Not found", { status: 404 });
    const body = Buffer.from(rows[0].b64, "base64");
    return new Response(body, {
      headers: {
        "Content-Type": rows[0].mime,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Error", { status: 500 });
  }
}
