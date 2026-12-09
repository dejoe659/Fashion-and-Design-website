import { sql } from "@/lib/db";
import ConfirmButton from "@/components/ConfirmButton";
import { moderateReview } from "../actions";

export const metadata = { title: "Admin: Reviews" };

export default async function AdminReviews() {
  const reviews = await sql`SELECT * FROM reviews ORDER BY approved, created_at DESC`;
  return (
    <section className="block">
      <div className="wrap">
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Reviews</h1>
        <p className="muted">Customer reviews only show on the website after you approve them.</p>
        <div className="grid" style={{ marginTop: 20 }}>
          {reviews.map((r) => (
            <div className="card" key={r.id}>
              <div className="gold">{"★".repeat(r.rating)} <span className="badge">{r.approved ? "published" : "waiting for approval"}</span></div>
              <p>“{r.comment}” <span className="muted">· {r.name}</span></p>
              <form action={moderateReview} style={{ display: "flex", gap: 8 }}>
                <input type="hidden" name="id" value={r.id} />
                {!r.approved && <button className="btn small" name="do" value="approve" type="submit">Approve</button>}
                {r.approved && <button className="btn ghost small" name="do" value="hide" type="submit">Hide</button>}
                <ConfirmButton className="btn danger small" name="do" value="delete" type="submit" message="Delete this review?">Delete</ConfirmButton>
              </form>
            </div>
          ))}
          {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
        </div>
      </div>
    </section>
  );
}
