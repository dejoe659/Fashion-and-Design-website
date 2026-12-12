import { parseVideo } from "@/lib/video";

export default function VideoPlayer({ url, title }) {
  const v = parseVideo(url);
  if (!v) {
    return (
      <div className="ph" style={{ aspectRatio: "16/9" }}>
        <a href={url} target="_blank" rel="noopener noreferrer">Watch video</a>
      </div>
    );
  }
  if (v.kind === "file") {
    return <video className="vid" src={v.src} controls playsInline preload="metadata" aria-label={title} />;
  }
  return (
    <iframe
      className={"vid" + (v.tall ? " tall" : "")}
      src={v.src}
      title={title}
      loading="lazy"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
    />
  );
}
