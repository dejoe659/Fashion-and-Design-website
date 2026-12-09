import Link from "next/link";
import { sql, safe } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { submitReview } from "../actions";

export const metadata = { title: "Customer Reviews" };

export default async function Reviews({ searchParams }) {
  const { error, ok } = await searchParams;
  const reviews = await safe(() => sql`SELECT name, rating, comment, created_at FROM reviews WHERE approved ORDER BY created_at DESC`);
  const user = await safe(() => getUser(), null);

  return (
    <section className="block">
      <div className="wrap" style={{ maxWidth: 860 }}>
        <div className="eyebrow">Reviews</div>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Look Sharp, Feel Royal</h1>

        <div className="grid" style={{ margin: "24px 0" }}>
          {reviews.map((r, i) => (
            <div className="card" key={i}>
              <div className="gold">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</div>
              <p className="quote">“{r.comment}”</p>
              <strong>{r.name}</strong>
            </div>
          ))}
          {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
        </div>

        <h2>Leave a review</h2>
        {ok && <p className="msg ok">Thank you! Your review will appear once approved.</p>}
        {error && <p className="msg err">{error}</p>}
        {user ? (
          <form className="f" action={submitReview}>
            <label>Rating
              <select name="rating" defaultValue="5">
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}
              </select>
            </label>
            <label>Your review
              <textarea name="comment" required placeholder="Tell us about your outfit and the service" />
            </label>
            <button className="btn" type="submit">Submit review</button>
          </form>
        ) : (
          <p className="muted"><Link href="/login">Log in</Link> to leave a review.</p>
        )}
      </div>
    </section>
  );
}
