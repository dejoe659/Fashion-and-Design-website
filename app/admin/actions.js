"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ORDER_STAGES } from "@/lib/site";
import { SETTING_FIELDS } from "@/lib/settings";

const s = (fd, k) => String(fd.get(k) ?? "").trim();
const int = (v) => parseInt(v, 10);
const num = (v) => (v === "" || v == null ? null : Math.max(0, parseInt(v, 10) || 0));

// Saves an uploaded photo into the database and returns its public URL
async function storeImage(file) {
  if (!file || typeof file === "string" || !file.size) return null;
  if (!file.type.startsWith("image/")) throw new Error("File is not an image");
  if (file.size > 4 * 1024 * 1024) throw new Error("Image is larger than 4MB");
  const hex = Buffer.from(await file.arrayBuffer()).toString("hex");
  const rows = await sql`INSERT INTO images (mime, data) VALUES (${file.type}, decode(${hex}, 'hex')) RETURNING id`;
  return `/api/img/${rows[0].id}`;
}

/* ---------------- orders ---------------- */
export async function updateOrder(fd) {
  await requireAdmin();
  const id = int(s(fd, "id"));
  const status = s(fd, "status");
  if (!ORDER_STAGES.includes(status)) return;
  await sql`
    UPDATE orders SET
      status = ${status},
      payment_status = ${s(fd, "payment_status")},
      price = ${num(s(fd, "price"))},
      deposit = ${num(s(fd, "deposit"))},
      garment = ${s(fd, "garment")},
      category = ${s(fd, "category")},
      quantity = ${Math.max(1, int(s(fd, "quantity")) || 1)},
      details = ${s(fd, "details")}
    WHERE id = ${id}`;
  revalidatePath("/admin");
}

export async function toggleCancelOrder(fd) {
  await requireAdmin();
  await sql`UPDATE orders SET cancelled = NOT cancelled WHERE id = ${int(s(fd, "id"))}`;
  revalidatePath("/admin");
}

export async function deleteOrder(fd) {
  await requireAdmin();
  await sql`DELETE FROM orders WHERE id = ${int(s(fd, "id"))}`;
  revalidatePath("/admin");
}

/* ---------------- bookings ---------------- */
export async function setBookingStatus(fd) {
  await requireAdmin();
  await sql`UPDATE bookings SET status = ${s(fd, "status")} WHERE id = ${int(s(fd, "id"))}`;
  revalidatePath("/admin");
}

export async function deleteBooking(fd) {
  await requireAdmin();
  await sql`DELETE FROM bookings WHERE id = ${int(s(fd, "id"))}`;
  revalidatePath("/admin");
}

/* ---------------- reviews ---------------- */
export async function moderateReview(fd) {
  await requireAdmin();
  const id = int(s(fd, "id"));
  const action = s(fd, "do");
  if (action === "approve") await sql`UPDATE reviews SET approved = true WHERE id = ${id}`;
  else if (action === "hide") await sql`UPDATE reviews SET approved = false WHERE id = ${id}`;
  else await sql`DELETE FROM reviews WHERE id = ${id}`;
  revalidatePath("/admin/reviews");
  revalidatePath("/reviews");
  revalidatePath("/");
}

/* ---------------- gallery ---------------- */
export async function addGalleryItem(fd) {
  await requireAdmin();
  const title = s(fd, "title");
  const category = s(fd, "category");
  let url = s(fd, "image_url");
  const uploaded = await storeImage(fd.get("photo"));
  if (uploaded) url = uploaded;
  if (!title || !url) return;
  if (!url.startsWith("/") && !/^https?:\/\//i.test(url)) return;
  await sql`INSERT INTO gallery (title, category, image_url) VALUES (${title}, ${category}, ${url})`;
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
}

export async function deleteGalleryItem(fd) {
  await requireAdmin();
  await sql`DELETE FROM gallery WHERE id = ${int(s(fd, "id"))}`;
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
}

/* ---------------- services ---------------- */
export async function saveService(fd) {
  await requireAdmin();
  const id = int(s(fd, "id"));
  const vals = {
    name: s(fd, "name"),
    description: s(fd, "description"),
    price: num(s(fd, "price_from")),
    category: s(fd, "category"),
    sort: int(s(fd, "sort")) || 0,
  };
  if (!vals.name) return;
  if (id) {
    await sql`UPDATE services SET name = ${vals.name}, description = ${vals.description}, price_from = ${vals.price},
              category = ${vals.category}, sort = ${vals.sort} WHERE id = ${id}`;
  } else {
    await sql`INSERT INTO services (name, description, price_from, category, sort)
              VALUES (${vals.name}, ${vals.description}, ${vals.price}, ${vals.category}, ${vals.sort})`;
  }
  revalidatePath("/admin/services");
  revalidatePath("/services");
  revalidatePath("/");
}

export async function deleteService(fd) {
  await requireAdmin();
  await sql`DELETE FROM services WHERE id = ${int(s(fd, "id"))}`;
  revalidatePath("/admin/services");
  revalidatePath("/services");
  revalidatePath("/");
}

/* ---------------- customers ---------------- */
export async function setRole(fd) {
  const me = await requireAdmin();
  const id = int(s(fd, "id"));
  if (id === me.id) return; // cannot change your own role
  const role = s(fd, "role") === "admin" ? "admin" : "customer";
  await sql`UPDATE users SET role = ${role} WHERE id = ${id}`;
  revalidatePath("/admin/customers");
}

export async function deleteCustomer(fd) {
  const me = await requireAdmin();
  const id = int(s(fd, "id"));
  if (id === me.id) return;
  await sql`DELETE FROM users WHERE id = ${id}`;
  revalidatePath("/admin/customers");
}

/* ---------------- settings ---------------- */
export async function saveSettings(fd) {
  await requireAdmin();
  const keys = SETTING_FIELDS.map((f) => f.key);
  const vals = SETTING_FIELDS.map((f) => String(fd.get(f.key) ?? "").trim());
  await sql`
    INSERT INTO settings (key, value)
    SELECT * FROM unnest(${keys}::text[], ${vals}::text[])
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
  revalidatePath("/", "layout");
}

export async function saveLogo(fd) {
  await requireAdmin();
  const url = await storeImage(fd.get("logo"));
  if (!url) return;
  await sql`INSERT INTO settings (key, value) VALUES ('logo_url', ${url})
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
  revalidatePath("/", "layout");
}

export async function resetLogo() {
  await requireAdmin();
  await sql`DELETE FROM settings WHERE key = 'logo_url'`;
  revalidatePath("/", "layout");
}
