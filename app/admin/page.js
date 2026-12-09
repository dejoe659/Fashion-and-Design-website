import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ORDER_STAGES, CATEGORIES, naira, waLink } from "@/lib/site";
import { updateOrder, setBookingStatus, moderateReview, addGalleryItem, deleteGalleryItem } from "./actions";

export const metadata = { title: "Admin Dashboard" };

export default async function Admin() {
  await requireAdmin();
  const [orders, bookings, reviews, gallery, counts] = await Promise.all([
    sql`SELECT o.*, u.name AS customer, u.phone, u.email FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.created_at DESC`,
    sql`SELECT * FROM bookings ORDER BY preferred_date DESC`,
    sql`SELECT * FROM reviews ORDER BY approved, created_at DESC`,
    sql`SELECT * FROM gallery ORDER BY created_at DESC`,
    sql`SELECT
      (SELECT count(*) FROM orders) AS orders,
      (SELECT count(*) FROM orders WHERE payment_status = 'pending') AS pending_payments,
      (SELECT count(*) FROM bookings WHERE status = 'pending') AS pending_bookings,
      (SELECT count(*) FROM reviews WHERE NOT approved) AS pending_reviews`,
  ]);
  const c = counts[0];

  return (
    <section className="block">
      <div className="wrap">
        <div className="eyebrow">Admin</div>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Dashboard</h1>

        <div className="grid g4" style={{ margin: "20px 0 40px" }}>
          <div className="card"><div className="muted">Total orders</div><h2>{c.orders}</h2></div>
          <div className="card"><div className="muted">Payments to confirm</div><h2 className="gold">{c.pending_payments}</h2></div>
          <div className="card"><div className="muted">Pending bookings</div><h2>{c.pending_bookings}</h2></div>
          <div className="card"><div className="muted">Reviews to approve</div><h2>{c.pending_reviews}</h2></div>
        </div>

        <h2>Orders</h2>
        <div className="grid">
          {orders.map((o) => (
            <div className="card" key={o.id}>
              <h3>{o.garment} <span className="badge">{o.code}</span></h3>
              <p className="muted">
                {o.customer} · {o.phone || "no phone"} · {o.email}<br />
                {o.category} · Qty {o.quantity}{o.needed_by ? ` · Needed by ${new Date(o.needed_by).toDateString()}` : ""}
                {o.payment_reference ? ` · Payment: ${o.payment_method} (${o.payment_reference})` : ""}
              </p>
              {o.details && <p>{o.details}</p>}
              {o.measurements && Object.keys(o.measurements).length > 0 && (
                <p className="muted">
                  Measurements (in): {Object.entries(o.measurements).map(([k, v]) => `${k} ${v}`).join(" · ")}
                </p>
              )}
              <form className="f" action={updateOrder} style={{ maxWidth: "none" }}>
                <input type="hidden" name="id" value={o.id} />
                <div className="row2">
                  <label>Stage
                    <select name="status" defaultValue={o.status}>
                      {ORDER_STAGES.map((st) => <option key={st}>{st}</option>)}
                    </select>
                  </label>
                  <label>Payment
                    <select name="payment_status" defaultValue={o.payment_status}>
                      <option value="unpaid">unpaid</option>
                      <option value="pending">pending check</option>
                      <option value="confirmed">confirmed</option>
                    </select>
                  </label>
                  <label>Price (₦)<input name="price" type="number" min="0" defaultValue={o.price ?? ""} /></label>
                  <label>Deposit (₦)<input name="deposit" type="number" min="0" defaultValue={o.deposit ?? ""} /></label>
                </div>
                <div>
                  <button className="btn small" type="submit">Save</button>{" "}
                  <a className="btn ghost small" target="_blank" rel="noopener noreferrer"
                    href={`https://wa.me/${(o.phone || "").replace(/^0/, "234").replace(/\D/g, "")}?text=${encodeURIComponent(`Hello ${o.customer}, update on your Peezy Empire order ${o.code}: ${o.status}.`)}`}>
                    WhatsApp customer
                  </a>
                </div>
              </form>
              <p className="muted">Price on file: {naira(o.price)}</p>
            </div>
          ))}
          {orders.length === 0 && <p className="muted">No orders yet.</p>}
        </div>

        <h2 style={{ marginTop: 48 }}>Measurement bookings</h2>
        <div className="tablewrap card">
          <table>
            <thead><tr><th>Name</th><th>Phone</th><th>Date</th><th>Time</th><th>Purpose</th><th>Status</th></tr></thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.name}</td><td>{b.phone}</td>
                  <td>{new Date(b.preferred_date).toDateString()}</td><td>{b.preferred_time}</td><td>{b.purpose}</td>
                  <td>
                    <form action={setBookingStatus}>
                      <input type="hidden" name="id" value={b.id} />
                      <select name="status" defaultValue={b.status}>
                        <option>pending</option><option>confirmed</option><option>done</option><option>cancelled</option>
                      </select>{" "}
                      <button className="btn small" type="submit">Save</button>
                    </form>
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && <tr><td colSpan={6} className="muted">No bookings yet.</td></tr>}
            </tbody>
          </table>
        </div>

        <h2 style={{ marginTop: 48 }}>Reviews</h2>
        <div className="grid">
          {reviews.map((r) => (
            <div className="card" key={r.id}>
              <div className="gold">{"★".repeat(r.rating)} <span className="badge">{r.approved ? "published" : "waiting"}</span></div>
              <p>“{r.comment}” <span className="muted">· {r.name}</span></p>
              <form action={moderateReview}>
                <input type="hidden" name="id" value={r.id} />
                {!r.approved && <button className="btn small" name="do" value="approve" type="submit">Approve</button>}{" "}
                <button className="btn danger small" name="do" value="delete" type="submit">Delete</button>
              </form>
            </div>
          ))}
          {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
        </div>

        <h2 style={{ marginTop: 48 }}>Gallery</h2>
        <form className="f" action={addGalleryItem} style={{ marginBottom: 20 }}>
          <div className="row2">
            <label>Title<input name="title" required /></label>
            <label>Category
              <select name="category">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
            </label>
          </div>
          <label>Image URL (https link to the photo)<input name="image_url" type="url" required placeholder="https://..." /></label>
          <button className="btn" type="submit">Add to gallery</button>
        </form>
        <div className="gallery">
          {gallery.map((g) => (
            <figure key={g.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.image_url} alt={g.title} loading="lazy" />
              <figcaption>
                {g.title}
                <form action={deleteGalleryItem} style={{ marginTop: 8 }}>
                  <input type="hidden" name="id" value={g.id} />
                  <button className="btn danger small" type="submit">Remove</button>
                </form>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
