"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ORDER_STAGES } from "@/lib/site";

const s = (fd, k) => String(fd.get(k) ?? "").trim();
const num = (v) => (v === "" || v == null ? null : Math.max(0, parseInt(v, 10) || 0));

export async function updateOrder(fd) {
  await requireAdmin();
  const id = parseInt(s(fd, "id"), 10);
  const status = s(fd, "status");
  if (!ORDER_STAGES.includes(status)) return;
  const price = num(s(fd, "price"));
  const deposit = num(s(fd, "deposit"));
  const paymentStatus = s(fd, "payment_status");
  await sql`
    UPDATE orders SET status = ${status}, price = ${price}, deposit = ${deposit}, payment_status = ${paymentStatus}
    WHERE id = ${id}`;
  revalidatePath("/admin");
}

export async function setBookingStatus(fd) {
  await requireAdmin();
  await sql`UPDATE bookings SET status = ${s(fd, "status")} WHERE id = ${parseInt(s(fd, "id"), 10)}`;
  revalidatePath("/admin");
}

export async function moderateReview(fd) {
  await requireAdmin();
  const id = parseInt(s(fd, "id"), 10);
  if (s(fd, "do") === "approve") await sql`UPDATE reviews SET approved = true WHERE id = ${id}`;
  else await sql`DELETE FROM reviews WHERE id = ${id}`;
  revalidatePath("/admin");
  revalidatePath("/reviews");
}

export async function addGalleryItem(fd) {
  await requireAdmin();
  const title = s(fd, "title");
  const category = s(fd, "category");
  const url = s(fd, "image_url");
  if (!title || !/^https?:\/\//i.test(url)) return;
  await sql`INSERT INTO gallery (title, category, image_url) VALUES (${title}, ${category}, ${url})`;
  revalidatePath("/admin");
  revalidatePath("/gallery");
}

export async function deleteGalleryItem(fd) {
  await requireAdmin();
  await sql`DELETE FROM gallery WHERE id = ${parseInt(s(fd, "id"), 10)}`;
  revalidatePath("/admin");
  revalidatePath("/gallery");
}
