"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { sql } from "@/lib/db";
import { createSession, destroySession, requireUser, getUser } from "@/lib/auth";
import { ensureSchema } from "@/lib/db";
import { createResetLink, findValidReset, sendResetEmail } from "@/lib/reset";

const s = (fd, k) => String(fd.get(k) ?? "").trim();
const enc = encodeURIComponent;

export async function register(fd) {
  const name = s(fd, "name");
  const email = s(fd, "email").toLowerCase();
  const phone = s(fd, "phone");
  const password = s(fd, "password");
  if (!name || !email || password.length < 6) {
    redirect("/register?error=" + enc("Enter your name, email and a password of at least 6 characters."));
  }
  const exists = await sql`SELECT 1 FROM users WHERE email = ${email}`;
  if (exists.length) redirect("/register?error=" + enc("That email is already registered. Please log in."));
  const role = process.env.ADMIN_EMAIL && email === process.env.ADMIN_EMAIL.toLowerCase() ? "admin" : "customer";
  const hash = await bcrypt.hash(password, 10);
  const rows = await sql`
    INSERT INTO users (name, email, phone, password_hash, role)
    VALUES (${name}, ${email}, ${phone}, ${hash}, ${role}) RETURNING id`;
  await createSession(rows[0]);
  redirect(role === "admin" ? "/admin" : "/account");
}

export async function login(fd) {
  const email = s(fd, "email").toLowerCase();
  const password = s(fd, "password");
  const rows = await sql`SELECT id, password_hash, role FROM users WHERE email = ${email}`;
  const u = rows[0];
  if (!u || !(await bcrypt.compare(password, u.password_hash))) {
    redirect("/login?error=" + enc("Incorrect email or password."));
  }
  await createSession(u);
  redirect(u.role === "admin" ? "/admin" : "/account");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

const MEASURES = [
  "chest", "waist", "hip", "shoulder", "sleeve", "neck", "length", "inseam", "thigh", "bust", "underbust", "armhole",
];

export async function placeOrder(fd) {
  const user = await requireUser();
  const category = s(fd, "category");
  const garment = s(fd, "garment");
  const quantity = Math.max(1, parseInt(s(fd, "quantity")) || 1);
  const neededBy = s(fd, "needed_by") || null;
  const details = s(fd, "details");
  if (!category || !garment) redirect("/order?error=" + enc("Please choose a category and describe the outfit."));

  const measurements = {};
  for (const m of MEASURES) {
    const v = s(fd, "m_" + m);
    if (v) measurements[m] = v;
  }
  const code = "PE-" + randomBytes(3).toString("hex").toUpperCase();
  await sql`
    INSERT INTO orders (code, user_id, category, garment, quantity, needed_by, details, measurements)
    VALUES (${code}, ${user.id}, ${category}, ${garment}, ${quantity}, ${neededBy}, ${details}, ${JSON.stringify(measurements)}::jsonb)`;
  redirect("/account?placed=" + code);
}

export async function submitPayment(fd) {
  const user = await requireUser();
  const code = s(fd, "code");
  const method = s(fd, "method");
  const reference = s(fd, "reference");
  await sql`
    UPDATE orders SET payment_method = ${method}, payment_reference = ${reference}, payment_status = 'pending'
    WHERE code = ${code} AND user_id = ${user.id} AND payment_status <> 'confirmed'`;
  redirect("/account?paid=" + code);
}

export async function createBooking(fd) {
  const user = await getUser();
  const name = s(fd, "name");
  const phone = s(fd, "phone");
  const date = s(fd, "preferred_date");
  const time = s(fd, "preferred_time");
  const purpose = s(fd, "purpose");
  if (!name || !phone || !date) redirect("/book?error=" + enc("Name, phone and preferred date are required."));
  await sql`
    INSERT INTO bookings (user_id, name, phone, preferred_date, preferred_time, purpose)
    VALUES (${user?.id ?? null}, ${name}, ${phone}, ${date}, ${time}, ${purpose})`;
  redirect("/book?ok=1");
}

export async function submitReview(fd) {
  const user = await requireUser();
  const rating = Math.min(5, Math.max(1, parseInt(s(fd, "rating")) || 5));
  const comment = s(fd, "comment");
  if (!comment) redirect("/reviews?error=" + enc("Please write a short review."));
  await sql`INSERT INTO reviews (user_id, name, rating, comment) VALUES (${user.id}, ${user.name}, ${rating}, ${comment})`;
  redirect("/reviews?ok=1");
}

export async function trackOrder(fd) {
  const code = s(fd, "code").toUpperCase();
  redirect("/track?code=" + enc(code));
}

export async function requestReset(fd) {
  const email = s(fd, "email").toLowerCase();
  if (email) {
    await ensureSchema();
    const rows = await sql`SELECT id, name, email FROM users WHERE email = ${email}`;
    const u = rows[0];
    if (u) {
      // at most one email every 2 minutes per account
      const recent = await sql`SELECT 1 FROM password_resets WHERE user_id = ${u.id} AND created_at > now() - interval '2 minutes'`;
      if (!recent.length) {
        const link = await createResetLink(u.id);
        await sendResetEmail({ to: u.email, name: u.name, link });
      }
    }
  }
  // Same answer whether or not the email exists, so nobody can probe for accounts
  redirect("/forgot-password?sent=1");
}

export async function resetPassword(fd) {
  const token = s(fd, "token");
  const password = s(fd, "password");
  const confirm = s(fd, "confirm");
  const back = "/reset-password/" + enc(token);
  if (password.length < 6) redirect(back + "?error=" + enc("Password must be at least 6 characters."));
  if (password !== confirm) redirect(back + "?error=" + enc("The two passwords do not match."));
  const reset = await findValidReset(token);
  if (!reset) redirect("/forgot-password?expired=1");
  const hash = await bcrypt.hash(password, 10);
  await sql`UPDATE users SET password_hash = ${hash} WHERE id = ${reset.user_id}`;
  await sql`UPDATE password_resets SET used = true WHERE user_id = ${reset.user_id}`;
  redirect("/login?ok=" + enc("Password changed. Please log in with your new password."));
}
