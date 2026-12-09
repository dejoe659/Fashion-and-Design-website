import Link from "next/link";
import { getSettings } from "@/lib/settings";

export const metadata = { title: "About Us" };

export default async function About() {
  const s = await getSettings();
  const paragraphs = String(s.about_text).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <section className="block">
      <div className="wrap" style={{ maxWidth: 820 }}>
        <div className="eyebrow">About Us</div>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Your Style, Our Craft</h1>
        {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        <div className="grid g3" style={{ margin: "28px 0" }}>
          {["Sharp", "Affordable", "Premium"].map((w) => (
            <div className="card" key={w}><h3 className="gold">{w}</h3></div>
          ))}
        </div>
        <h2>Our promise</h2>
        <ul>
          {s.taglineList.slice(0, 4).map((t) => <li key={t}>{t}</li>)}
        </ul>
        <p style={{ marginTop: 24 }}>
          <Link className="btn" href="/order">Place an Order</Link>{" "}
          <Link className="btn ghost" href="/book">Book a Measurement</Link>
        </p>
      </div>
    </section>
  );
}
