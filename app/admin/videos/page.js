import { sql } from "@/lib/db";
import { VIDEO_HELP } from "@/lib/video";
import VideoPlayer from "@/components/VideoPlayer";
import ConfirmButton from "@/components/ConfirmButton";
import { addVideo, deleteVideo } from "../actions";

export const metadata = { title: "Admin: Videos" };

export default async function AdminVideos({ searchParams }) {
  const { error, ok } = await searchParams;
  const videos = await sql`SELECT * FROM videos ORDER BY created_at DESC`;
  return (
    <section className="block">
      <div className="wrap">
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Videos</h1>
        <p className="muted">Post videos of your work. They appear on the Videos page and the homepage.</p>

        <div className="card" style={{ margin: "20px 0 32px" }}>
          <h3>Post a video</h3>
          {ok && <p className="msg ok">Video posted.</p>}
          {error && <p className="msg err">{error}</p>}
          <form className="f" action={addVideo}>
            <label>Title<input name="title" required placeholder="e.g. Making of a royal agbada" /></label>
            <label>Video link<input name="url" type="url" required placeholder="https://..." /></label>
            <p className="muted" style={{ margin: 0, fontSize: ".85rem" }}>
              {VIDEO_HELP} Tip: upload the video to your YouTube, Facebook or TikTok first, then paste its link here.
            </p>
            <label>Short description (optional)<textarea name="description" /></label>
            <div><button className="btn" type="submit">Post video</button></div>
          </form>
        </div>

        <div className="grid g3">
          {videos.map((v) => (
            <div className="vcard" key={v.id}>
              <VideoPlayer url={v.url} title={v.title} />
              <div className="body">
                <strong>{v.title}</strong>
                <p className="muted" style={{ margin: "4px 0 10px" }}>{new Date(v.created_at).toDateString()}</p>
                <form action={deleteVideo}>
                  <input type="hidden" name="id" value={v.id} />
                  <ConfirmButton className="btn danger small" type="submit" message="Delete this video?">Delete</ConfirmButton>
                </form>
              </div>
            </div>
          ))}
          {videos.length === 0 && <p className="muted">No videos yet.</p>}
        </div>
      </div>
    </section>
  );
}
