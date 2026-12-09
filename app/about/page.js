import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata = { title: "About Us" };

export default function About() {
  return (
    <section className="block">
      <div className="wrap" style={{ maxWidth: 820 }}>
        <div className="eyebrow">About Us</div>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Your Style, Our Craft</h1>
        <p>
          Peezy Empire is a tailoring and fashion house in {SITE.address.split(",")[0]}, Enugu State, owned and run by{" "}
          <strong>{SITE.owner}</strong>. We make sharp, affordable, premium outfits for the whole family: men, women and children.
        </p>
        <p>
          From everyday wear to owambe royalty, every outfit is cut and sewn to your measurements so it fits properly and
          looks the part. We believe looking good should not cost a fortune.
        </p>
        <div className="grid g3" style={{ margin: "28px 0" }}>
          {["Sharp", "Affordable", "Premium"].map((w) => (
            <div className="card" key={w}><h3 className="gold">{w}</h3></div>
          ))}
        </div>
        <h2>Our promise</h2>
        <ul>
          {SITE.taglines.slice(0, 4).map((t) => <li key={t}>{t}</li>)}
        </ul>
        <p style={{ marginTop: 24 }}>
          <Link className="btn" href="/order">Place an Order</Link>{" "}
          <Link className="btn ghost" href="/book">Book a Measurement</Link>
        </p>
      </div>
    </section>
  );
}
