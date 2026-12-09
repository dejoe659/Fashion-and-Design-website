import { sql, safe, ensureSchema } from "@/lib/db";
import OrderStages from "@/components/OrderStages";
import { trackOrder } from "../actions";

export const metadata = { title: "Track Your Order" };

export default async function Track({ searchParams }) {
  const { code } = await searchParams;
  let order = null;
  if (code) {
    await safe(() => ensureSchema());
    const rows = await safe(() => sql`SELECT code, garment, status, needed_by, cancelled FROM orders WHERE code = ${code.toUpperCase()}`);
    order = rows[0] ?? null;
  }
  return (
    <section className="block">
      <div className="wrap" style={{ maxWidth: 640 }}>
        <div className="eyebrow">Order tracking</div>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Where is my outfit?</h1>
        <form className="f" action={trackOrder}>
          <label>Order code (e.g. PE-1A2B3C)<input name="code" defaultValue={code ?? ""} required /></label>
          <button className="btn" type="submit">Track</button>
        </form>
        {code && !order && <p className="msg err" style={{ marginTop: 20 }}>No order found with that code.</p>}
        {order && (
          <div className="card" style={{ marginTop: 24 }}>
            <h3>{order.garment}</h3>
            <p className="muted">Order {order.code}</p>
            {order.cancelled ? <p className="msg err">This order was cancelled. Please contact us.</p> : <OrderStages status={order.status} />}
          </div>
        )}
      </div>
    </section>
  );
}
