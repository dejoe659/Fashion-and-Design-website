// Works out how to show a pasted video link.
// Returns { kind, src } or null if we can't embed it.
export function parseVideo(input) {
  let u;
  try {
    u = new URL(String(input).trim());
  } catch {
    return null;
  }
  if (!/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname.replace(/^www\.|^m\./, "");

  // YouTube
  if (host === "youtu.be") {
    const id = u.pathname.slice(1).split("/")[0];
    return id ? { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` } : null;
  }
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    let id = u.searchParams.get("v");
    const m = u.pathname.match(/^\/(shorts|embed|live)\/([\w-]+)/);
    if (m) id = m[2];
    return id ? { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` } : null;
  }

  // Facebook (videos, reels, watch links)
  if (host === "facebook.com" || host === "fb.watch") {
    return { kind: "iframe", src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u.href)}&show_text=false` };
  }

  // TikTok (needs the full link that contains /video/<number>)
  if (host === "tiktok.com") {
    const m = u.pathname.match(/\/video\/(\d+)/);
    return m ? { kind: "iframe", src: `https://www.tiktok.com/embed/v2/${m[1]}`, tall: true } : null;
  }

  // Instagram reels / posts
  if (host === "instagram.com") {
    const m = u.pathname.match(/^\/(reel|p|tv)\/([\w-]+)/);
    return m ? { kind: "iframe", src: `https://www.instagram.com/${m[1]}/${m[2]}/embed`, tall: true } : null;
  }

  // Direct video file
  if (/\.(mp4|webm|mov|m4v|ogg)$/i.test(u.pathname)) return { kind: "file", src: u.href };

  return null;
}

export const VIDEO_HELP =
  "Paste a link from YouTube, Facebook, TikTok (the full link with /video/ in it), Instagram, or a direct .mp4 file link.";
