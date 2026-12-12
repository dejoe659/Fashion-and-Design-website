import { createHash, randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { sql, ensureSchema } from "./db";

const hash = (t) => createHash("sha256").update(t).digest("hex");
export const RESET_MINUTES = 60;

// Creates a one-time reset token for a user and returns the full link.
export async function createResetLink(userId) {
  await ensureSchema();
  const token = randomBytes(32).toString("hex");
  await sql`UPDATE password_resets SET used = true WHERE user_id = ${userId} AND NOT used`;
  await sql`
    INSERT INTO password_resets (user_id, token_hash, expires_at)
    VALUES (${userId}, ${hash(token)}, now() + (${RESET_MINUTES} * interval '1 minute'))`;
  return `${await baseUrl()}/reset-password/${token}`;
}

export async function findValidReset(token) {
  if (!/^[a-f0-9]{64}$/.test(String(token))) return null;
  await ensureSchema();
  const rows = await sql`
    SELECT id, user_id FROM password_resets
    WHERE token_hash = ${hash(token)} AND NOT used AND expires_at > now()`;
  return rows[0] ?? null;
}

async function baseUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host");
  const proto = h.get("x-forwarded-proto") || (host?.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

// Sends the reset email through Resend (https://resend.com). Returns true if it was sent.
export async function sendResetEmail({ to, name, link }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const from = process.env.RESEND_FROM || "Peezy Empire <onboarding@resend.dev>";
  const safeName = String(name || "there").replace(/[<>&"]/g, "");
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        subject: "Reset your Peezy Empire password",
        text: `Hello ${safeName},\n\nUse this link to choose a new password. It works once and expires in ${RESET_MINUTES} minutes:\n\n${link}\n\nIf you did not ask for this, you can ignore this email.\n\nPeezy Empire`,
        html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;background:#0b0b0d;color:#f3efe6;border-radius:10px">
          <h2 style="color:#d4af37;font-family:Georgia,serif">Peezy Empire</h2>
          <p>Hello ${safeName},</p>
          <p>Use the button below to choose a new password. It works once and expires in ${RESET_MINUTES} minutes.</p>
          <p><a href="${link}" style="display:inline-block;background:#d4af37;color:#111;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:600">Reset password</a></p>
          <p style="color:#a8a294;font-size:13px">If you did not ask for this, you can ignore this email.</p></div>`,
      }),
    });
    if (!res.ok) console.error("Resend error:", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("Resend failed:", e.message);
    return false;
  }
}
