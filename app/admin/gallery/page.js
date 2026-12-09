import { sql } from "@/lib/db";
import { CATEGORIES } from "@/lib/site";
import ImageInput from "@/components/ImageInput";
import ConfirmButton from "@/components/ConfirmButton";
import { addGalleryItem, deleteGalleryItem } from "../actions";

export const metadata = { title: "Admin: Gallery" };

export default async function AdminGallery() {
  const gallery = await sql`SELECT * FROM gallery ORDER BY created_at DESC`;
  return (
    <section className="block">
      <div className="wrap">
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Gallery</h1>
        <p className="muted">Upload photos of your finished outfits. They appear on the Gallery page.</p>

        <div className="card" style={{ margin: "20px 0 32px" }}>
          <h3>Add a photo</h3>
          <form className="f" action={addGalleryItem}>
            <div className="row2">
              <label>Title<input name="title" required placeholder="e.g. Royal blue agbada" /></label>
              <label>Category
                <select name="category">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
              </label>
            </div>
            <ImageInput name="photo" label="Choose a photo from your phone or computer" />
            <label>Or paste an image link (optional)<input name="image_url" type="url" placeholder="https://..." /></label>
            <div><button className="btn" type="submit">Add to gallery</button></div>
          </form>
        </div>

        <div className="gallery">
          {gallery.map((g) => (
            <figure key={g.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.image_url} alt={g.title} loading="lazy" />
              <figcaption>
                {g.title} <span className="muted">· {g.category}</span>
                <form action={deleteGalleryItem} style={{ marginTop: 8 }}>
                  <input type="hidden" name="id" value={g.id} />
                  <ConfirmButton className="btn danger small" type="submit" message="Remove this photo?">Remove</ConfirmButton>
                </form>
              </figcaption>
            </figure>
          ))}
          {gallery.length === 0 && <p className="muted">No photos yet.</p>}
        </div>
      </div>
    </section>
  );
}
