import { sql, ensureSchema } from "@/lib/db";
import { ORDER_STAGES, CATEGORIES, naira } from "@/lib/site";
import { toWaNumber } from "@/lib/settings";
import ConfirmButton from "@/components/ConfirmButton";
import { confirmPayment, rejectPayment, updateOrder, toggleCancelOrder, deleteOrder, setBookingStatus, deleteBooking } from "./actions";

export const metadata = { title: "Admin: Orders" };

export default async function Admin({ searchParams }) {
  await ensureSchema();
  const { q = "" } = await searchParams;
  const like = `%${q}%`;
  const [pendingPay, orders, bookings, counts] = await Promise.all([
    sql`SELECT o.*, u.name AS customer, u.phone FROM orders o JOIN users u ON u.id = o.user_id
        WHERE o.payment_status = 'pending' AND NOT o.cancelled ORDER BY o.created_at`,
    sql`SELECT o.*, u.name AS customer, u.phone, u.email
        FROM orders o JOIN users u ON u.id = o.user_id
        WHERE (${q} = '' OR o.code ILIKE ${like} OR u.name ILIKE ${like} OR o.garment ILIKE ${like} OR u.phone ILIKE ${like})
        ORDER BY o.created_at DESC`,
    sql`SELECT * FROM bookings ORDER BY preferred_date DESC`,
    sql`SELECT
      (SELECT count(*) FROM orders WHERE NOT cancelled) AS orders,
      (SELECT count(*) FROM orders WHERE payment_status = 'pending' AND NOT cancelled) AS pending_payments,
      (SELECT count(*) FROM bookings WHERE status = 'pending') AS pending_bookings,
      (SELECT count(*) FROM reviews WHERE NOT approved) AS pending_reviews`,
  ]);
  const c = counts[0];

  return (
    <section className="block">
      <div className="wrap">
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Dashboard</h1>

        <div className="grid g4" style={{ margin: "20px 0 40px" }}>
          <div className="card"><div className="muted">Active orders</div><h2>{c.orders}</h2></div>
          <div className="card"><div className="muted">Payments to confirm</div><h2 className="gold">{c.pending_payments}</h2></div>
          <div className="card"><div className="muted">Pending bookings</div><h2>{c.pending_bookings}</h2></div>
          <div className="card"><div className="muted">Reviews to approve</div><h2>{c.pending_reviews}</h2></div>
        </div>

        <div className="card" style={{ marginBottom: 40, borderColor: pendingPay.length ? "var(--gold)" : undefined }}>
          <h2 style={{ fontSize: "1.5rem" }}>Payments waiting for confirmation ({pendingPay.length})</h2>
          <p className="muted">Check your bank app or POS for the money, then confirm. Confirming moves the order to &quot;Payment confirmed&quot;.</p>
          <div className="grid">
            {pendingPay.map((o) => (
              <div key={o.id} className="card" style={{ background: "var(--panel-2)" }}>
                <strong>{o.customer}</strong> <span className="badge">{o.code}</span>
                <p className="muted" style={{ margin: "6px 0" }}>
                  {o.garment} · Paid by <strong>{o.payment_method}</strong> · Reference: <strong>{o.payment_reference}</strong><br />
                  Price {naira(o.price)} · Deposit {naira(o.deposit)}
                </p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <form action={confirmPayment}>
                    <input type="hidden" name="id" value={o.id} />
                    <button className="btn small" type="submit">Confirm payment</button>
                  </form>
                  <form action={rejectPayment}>
                    <input type="hidden" name="id" value={o.id} />
                    <ConfirmButton className="btn danger small" type="submit" message="Reject this payment? The customer will be asked to pay again.">Not received</ConfirmButton>
                  </form>
                  <a className="btn ghost small" target="_blank" rel="noopener noreferrer"
                    href={`https://wa.me/${toWaNumber(o.phone)}?text=${encodeURIComponent(`Hello ${o.customer}, we have received your payment for order ${o.code}. Thank you!`)}`}>
                    WhatsApp customer
                  </a>
                </div>
              </div>
            ))}
            {pendingPay.length === 0 && <p className="muted">Nothing waiting. New payment submissions will show up here.</p>}
          </div>
        </div>

        <h2>Orders</h2>
        <form className="f" method="get" style={{ maxWidth: 520, gridTemplateColumns: "1fr auto", alignItems: "end" }}>
          <label>Search by code, customer, phone or outfit<input name="q" defaultValue={q} /></label>
          <button className="btn" type="submit">Search</button>
        </form>

        <div className="grid" style={{ marginTop: 20 }}>
          {orders.map((o) => (
            <div className="card" key={o.id} style={o.cancelled ? { opacity: 0.6 } : undefined}>
              <h3>{o.garment} <span className="badge">{o.code}</span> {o.cancelled && <span className="badge" style={{ borderColor: "var(--danger)", color: "var(--danger)" }}>cancelled</span>}</h3>
              <p className="muted">
                {o.customer} · {o.phone || "no phone"} · {o.email}<br />
                Ordered {new Date(o.created_at).toDateString()}
                {o.needed_by ? ` · Needed by ${new Date(o.needed_by).toDateString()}` : ""}
                {o.payment_reference ? ` · Payment: ${o.payment_method} (${o.payment_reference})` : ""}
              </p>
              {o.measurements && Object.keys(o.measurements).length > 0 && (
                <p className="muted">Measurements (in): {Object.entries(o.measurements).map(([k, v]) => `${k} ${v}`).join(" · ")}</p>
              )}

              <form className="f" action={updateOrder} style={{ maxWidth: "none" }}>
                <input type="hidden" name="id" value={o.id} />
                <div className="row2">
                  <label>Outfit<input name="garment" defaultValue={o.garment} required /></label>
                  <label>Category
                    <select name="category" defaultValue={o.category}>
                      {[...new Set([...CATEGORIES, o.category])].map((cat) => <option key={cat}>{cat}</option>)}
                    </select>
                  </label>
                  <label>Quantity<input name="quantity" type="number" min="1" defaultValue={o.quantity} /></label>
                </div>
                <label>Details<textarea name="details" defaultValue={o.details ?? ""} /></label>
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
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button className="btn small" type="submit">Save changes</button>
                  <a className="btn ghost small" target="_blank" rel="noopener noreferrer"
                    href={`https://wa.me/${toWaNumber(o.phone)}?text=${encodeURIComponent(`Hello ${o.customer}, update on your order ${o.code}: ${o.status}. Price: ${naira(o.price)}.`)}`}>
                    WhatsApp customer
                  </a>
                </div>
              </form>
              <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                <form action={toggleCancelOrder}>
                  <input type="hidden" name="id" value={o.id} />
                  <button className="btn ghost small" type="submit">{o.cancelled ? "Restore order" : "Cancel order"}</button>
                </form>
                <form action={deleteOrder}>
                  <input type="hidden" name="id" value={o.id} />
                  <ConfirmButton className="btn danger small" type="submit" message={`Permanently delete order ${o.code}?`}>Delete</ConfirmButton>
                </form>
              </div>
            </div>
          ))}
          {orders.length === 0 && <p className="muted">No orders found.</p>}
        </div>

        <h2 style={{ marginTop: 48 }}>Measurement bookings</h2>
        <div className="tablewrap card">
          <table>
            <thead><tr><th>Name</th><th>Phone</th><th>Date</th><th>Time</th><th>Purpose</th><th>Status</th><th></th></tr></thead>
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
                  <td>
                    <form action={deleteBooking}>
                      <input type="hidden" name="id" value={b.id} />
                      <ConfirmButton className="btn danger small" type="submit" message="Delete this booking?">Delete</ConfirmButton>
                    </form>
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && <tr><td colSpan={7} className="muted">No bookings yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
