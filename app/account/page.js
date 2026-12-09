import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { SITE, naira } from "@/lib/site";
import { getSettings, wa } from "@/lib/settings";
import OrderStages from "@/components/OrderStages";
import { submitPayment } from "../actions";

export const metadata = { title: "My Account" };

export default async function Account({ searchParams }) {
  const user = await requireUser();
  const { placed, paid } = await searchParams;
  const orders = await sql`SELECT * FROM orders WHERE user_id = ${user.id} ORDER BY created_at DESC`;
  const s = await getSettings();

  return (
    <section className="block">
      <div className="wrap">
        <div className="eyebrow">My Account</div>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Hello, {user.name.split(" ")[0]}</h1>
        {placed && <p className="msg ok">Order {placed} received. We will contact you with the final price. Keep the code to track it.</p>}
        {paid && <p className="msg ok">Payment details for {paid} sent. We will confirm once we verify them.</p>}
        <p><Link className="btn" href="/order">New order</Link> <Link className="btn ghost" href="/book">Book a measurement</Link></p>

        <div className="grid" style={{ marginTop: 24 }}>
          {orders.map((o) => (
            <div className="card" key={o.id}>
              <h3>{o.garment} <span className="badge">{o.code}</span></h3>
              <p className="muted">
                {o.category} · Qty {o.quantity}
                {o.price != null && <> · Price {naira(o.price)} · Deposit {naira(o.deposit ?? Math.round((o.price * s.depositPercent) / 100))}</>}
                {" "}· Payment: {o.payment_status}
              </p>
              {o.cancelled ? <p className="msg err">This order was cancelled.</p> : <OrderStages status={o.status} />}

              {!o.cancelled && o.payment_status !== "confirmed" && (
                <details>
                  <summary className="gold" style={{ cursor: "pointer" }}>Pay deposit</summary>
                  <p className="muted">
                    Transfer to <strong>{s.bank_name}</strong>, account name <strong>{s.account_name}</strong>, number <strong>{s.account_number}</strong>,
                    then enter your reference below. For cash or POS, choose it and write &quot;paid in shop&quot;.
                  </p>
                  <form className="f" action={submitPayment}>
                    <input type="hidden" name="code" value={o.code} />
                    <label>Method
                      <select name="method" defaultValue="Bank transfer">
                        {SITE.payment.methods.map((m) => <option key={m}>{m}</option>)}
                      </select>
                    </label>
                    <label>Reference / sender name<input name="reference" required /></label>
                    <button className="btn small" type="submit">Send payment details</button>
                  </form>
                </details>
              )}
              {o.payment_status === "confirmed" && <p className="msg ok">Payment confirmed. Thank you.</p>}
              <p><a href={wa(s, `Hello ${s.name}, about my order ${o.code}`)} target="_blank" rel="noopener noreferrer">Message us about this order</a></p>
            </div>
          ))}
          {orders.length === 0 && <p className="muted">You have no orders yet.</p>}
        </div>
      </div>
    </section>
  );
}
