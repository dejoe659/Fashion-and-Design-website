import { sql, safe, ensureSchema } from "@/lib/db";
import VideoPlayer from "@/components/VideoPlayer";

export const metadata = { title: "Videos" };

export default async function Videos() {
  await safe(() => ensureSchema());
  const videos = await safe(() => sql`SELECT * FROM videos ORDER BY created_at DESC`);
  return (
    <section className="block">
      <div className="wrap">
        <div className="eyebrow">Videos</div>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>See Our Craft</h1>
        <div className="grid g3" style={{ marginTop: 24 }}>
          {videos.map((v) => (
            <div className="vcard" key={v.id}>
              <VideoPlayer url={v.url} title={v.title} />
              <div className="body">
                <strong>{v.title}</strong>
                {v.description && <p className="muted" style={{ margin: "6px 0 0" }}>{v.description}</p>}
              </div>
            </div>
          ))}
          {videos.length === 0 && <p className="muted">Videos of our work will be posted here soon.</p>}
        </div>
      </div>
    </section>
  );
}
