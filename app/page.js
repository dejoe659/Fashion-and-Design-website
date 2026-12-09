import Link from "next/link";
import { SITE, waLink, naira } from "@/lib/site";
import { sql, safe } from "@/lib/db";

export default async function Home() {
  const services = await safe(() => sql`SELECT * FROM services ORDER BY sort LIMIT 6`);
  const reviews = await safe(() => sql`SELECT name, rating, comment FROM reviews WHERE approved ORDER BY created_at DESC LIMIT 3`);

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="eyebrow">Tailoring &amp; Fashion · Nsukka, Enugu State</div>
          <h1>Dress Like <span className="gold">Royalty</span>,<br />Without Breaking the Bank.</h1>
          <p className="sub">{SITE.subtitle}</p>
          <div className="cta">
            <Link className="btn" href="/order">Place an Order</Link>
            <Link className="btn ghost" href="/book">Book a Measurement</Link>
            <a className="btn ghost" href={waLink()} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
          </div>
          <div className="ticker">
            {SITE.taglines.slice(0, 5).map((t) => <span className="pill" key={t}>{t}</span>)}
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <div className="eyebrow">What we make</div>
          <h2>One Empire, For Men, Women &amp; Children</h2>
          <div className="grid g3" style={{ marginTop: 24 }}>
            {services.map((s) => (
              <div className="card" key={s.id}>
                <h3>{s.name}</h3>
                <p className="muted">{s.description}</p>
                <div className="price">From {naira(s.price_from)}</div>
              </div>
            ))}
            {services.length === 0 && (
              <div className="card"><p className="muted">Our services will appear here. <Link href="/services">See all services</Link></p></div>
            )}
          </div>
          <p style={{ marginTop: 20 }}><Link href="/services">View all services and pricing →</Link></p>
        </div>
      </section>

      <section className="block" style={{ background: "var(--panel)", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
        <div className="wrap">
          <div className="eyebrow">How it works</div>
          <h2>Sewn to Perfection, Made for You</h2>
          <div className="grid g4" style={{ marginTop: 24 }}>
            {[
              ["1. Create an account", "Register once to order and track your outfits."],
              ["2. Send your order", "Describe the outfit and submit your measurements online, or book a visit."],
              ["3. Pay a deposit", "Pay by transfer, POS or cash and we confirm your payment."],
              ["4. Track and collect", "Follow every stage until your outfit is ready for collection."],
            ].map(([t, d]) => (
              <div className="card" key={t}><h3>{t}</h3><p className="muted">{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <div className="eyebrow">Kind words</div>
          <h2>We Don&apos;t Just Sew Clothes, We Sew Confidence</h2>
          <div className="grid g3" style={{ marginTop: 24 }}>
            {reviews.map((r, i) => (
              <div className="card" key={i}>
                <div className="gold">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</div>
                <p className="quote">“{r.comment}”</p>
                <strong>{r.name}</strong>
              </div>
            ))}
            {reviews.length === 0 && <div className="card"><p className="muted">Be the first to leave a review after your order.</p></div>}
          </div>
          <p style={{ marginTop: 20 }}><Link href="/reviews">Read all reviews →</Link></p>
        </div>
      </section>
    </>
  );
}
