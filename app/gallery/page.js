import { sql, safe } from "@/lib/db";
import { CATEGORIES } from "@/lib/site";

export const metadata = { title: "Fashion Gallery" };

export default async function Gallery({ searchParams }) {
  const { cat } = await searchParams;
  const items = await safe(() =>
    cat ? sql`SELECT * FROM gallery WHERE category = ${cat} ORDER BY created_at DESC` : sql`SELECT * FROM gallery ORDER BY created_at DESC`
  );
  return (
    <section className="block">
      <div className="wrap">
        <div className="eyebrow">Gallery</div>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Where Style Meets Perfection</h1>
        <div className="ticker" style={{ justifyContent: "flex-start", margin: "16px 0 24px" }}>
          <a className="pill" href="/gallery">All</a>
          {CATEGORIES.map((c) => <a className="pill" key={c} href={`/gallery?cat=${encodeURIComponent(c)}`}>{c}</a>)}
        </div>
        <div className="gallery">
          {items.map((g) => (
            <figure key={g.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.image_url} alt={g.title} loading="lazy" />
              <figcaption>{g.title} <span className="muted">· {g.category}</span></figcaption>
            </figure>
          ))}
          {items.length === 0 && (
            <figure>
              <div className="ph">Our latest outfits will be shown here soon</div>
              <figcaption className="muted">Admin can add photos from the dashboard.</figcaption>
            </figure>
          )}
        </div>
      </div>
    </section>
  );
}
