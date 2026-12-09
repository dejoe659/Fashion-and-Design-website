"use client";

import { useRef, useState } from "react";

// Lets the admin pick a photo, shrinks it in the browser (max 1600px, JPEG),
// and submits it with the form as a field called `name` (default "photo").
export default function ImageInput({ name = "photo", label = "Photo" }) {
  const hidden = useRef(null);
  const [info, setInfo] = useState("");

  async function onPick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setInfo("Preparing photo...");
    try {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bmp.width * scale);
      canvas.height = Math.round(bmp.height * scale);
      canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.85));
      const out = new File([blob], "photo.jpg", { type: "image/jpeg" });
      const dt = new DataTransfer();
      dt.items.add(out);
      hidden.current.files = dt.files;
      setInfo(`Ready (${Math.round(out.size / 1024)} KB)`);
    } catch {
      setInfo("Could not read that image. Try a JPG or PNG.");
    }
  }

  return (
    <label>
      {label}
      <input type="file" accept="image/*" onChange={onPick} />
      <input type="file" name={name} ref={hidden} style={{ display: "none" }} tabIndex={-1} />
      {info && <span className="muted">{info}</span>}
    </label>
  );
}
