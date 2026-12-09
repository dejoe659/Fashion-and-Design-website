import Link from "next/link";
import { sql, safe } from "@/lib/db";
import { naira, SITE } from "@/lib/site";
import { getSettings } from "@/lib/settings";

export const metadata = { title: "Services & Pricing" };

export default async function Services() {
  const s = await getSettings();
  const services = await safe(() => sql`SELECT * FROM services ORDER BY sort, id`);
  return (
    <section className="block">
      <div className="wrap">
        <div className="eyebrow">Services &amp; Pricing</div>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Perfect Fit for Every Body</h1>
        <p className="muted">Prices start from the amounts below and depend on fabric, style and detail. Final price is confirmed before you pay.</p>
        <div className="grid g3" style={{ marginTop: 24 }}>
          {services.map((sv) => (
            <div className="card" key={sv.id}>
              <span className="badge">{sv.category}</span>
              <h3 style={{ marginTop: 10 }}>{sv.name}</h3>
              <p className="muted">{sv.description}</p>
              <div className="price">From {naira(sv.price_from)}</div>
            </div>
          ))}
        </div>
        <div className="card" style={{ marginTop: 28 }}>
          <h3>Payment</h3>
          <p className="muted">
            We accept {SITE.payment.methods.join(", ").toLowerCase()}. A {s.depositPercent}% deposit is paid before production starts, and you
            receive a confirmation once we confirm your payment.
          </p>
          <Link className="btn" href="/order">Start your order</Link>
        </div>
      </div>
    </section>
  );
}
