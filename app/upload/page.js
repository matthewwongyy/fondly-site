"use client";
import { useState } from "react";
import Link from "next/link";

const SIZES = ["40cm", "55cm", "70cm"];

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [size, setSize] = useState("55cm");
  const [status, setStatus] = useState("idle"); // idle | reading | working | done | error
  const [mockupUrl, setMockupUrl] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleFile(f) {
    setMockupUrl(null);
    setErrorMsg("");

    const isHeic = /heic|heif/i.test(f.type) || /\.hei[cf]$/i.test(f.name);

    if (!isHeic) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
      setStatus("idle");
      return;
    }

    setStatus("reading");
    try {
      const heic2any = (await import("heic2any")).default;
      const converted = await heic2any({ blob: f, toType: "image/jpeg", quality: 0.92 });
      const jpegFile = new File(
        [converted],
        f.name.replace(/\.hei[cf]$/i, ".jpg"),
        { type: "image/jpeg" }
      );
      setFile(jpegFile);
      setPreview(URL.createObjectURL(jpegFile));
      setStatus("idle");
    } catch (err) {
      setErrorMsg("Could not read that photo. Try a JPEG or PNG instead.");
      setStatus("error");
    }
  }

  function startOver() {
    setFile(null);
    setPreview(null);
    setMockupUrl(null);
    setStatus("idle");
    setErrorMsg("");
  }

  async function generate() {
    if (!file) return;
    setStatus("working");
    setErrorMsg("");
    try {
      const form = new FormData();
      form.append("photo", file);
      form.append("size", size);

      const res = await fetch("/api/mockup", { method: "POST", body: form });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Something went wrong");
      }
      const data = await res.json();
      setMockupUrl(data.mockupUrl);
      setStatus("done");
    } catch (err) {
      setErrorMsg(err.message || "Could not generate a preview. Try again.");
      setStatus("error");
    }
  }

  const displayImage = mockupUrl || preview;
  const busy = status === "working" || status === "reading";

  return (
    <main className="wrap upload-page">
      <header className="masthead" style={{ padding: 0, marginBottom: 30 }}>
        <Link href="/" className="mark">Fondly<span>,</span></Link>
      </header>

      <p className="eyebrow">See it before you buy</p>
      <h1>Upload your pet&#39;s photo</h1>
      <p className="lead">A normal phone photo is fine. This takes about ten seconds.</p>

      <div className="file-drop-wrap">
        <label className="file-drop">
          <input
            type="file"
            accept="image/*,.heic,.heif"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          {displayImage ? (
            <img
              src={displayImage}
              alt={mockupUrl ? "Your pet on a pillow" : "Your uploaded photo"}
              className="file-preview"
            />
          ) : (
            <span>Tap to choose a photo</span>
          )}
        </label>

        {status === "reading" && (
          <div className="generating-overlay">
            <span>Reading your photo…</span>
          </div>
        )}
        {status === "working" && (
          <div className="generating-overlay">
            <span>Generating your preview…</span>
          </div>
        )}
        {mockupUrl && !busy && <span className="preview-badge">Preview</span>}
      </div>

      {mockupUrl && !busy && (
        <p className="aside" style={{ marginBottom: 24 }}>
          This is a preview to check the fit — the print your pillow ships
          with is checked by hand before it&#39;s made.
        </p>
      )}

      <fieldset className="size-picker">
        <legend>Size</legend>
        {SIZES.map((s) => (
          <label key={s} className={size === s ? "size-opt on" : "size-opt"}>
            <input
              type="radio"
              name="size"
              value={s}
              checked={size === s}
              onChange={() => setSize(s)}
            />
            {s}
          </label>
        ))}
      </fieldset>

      <button className="btn" onClick={generate} disabled={!file || busy}>
        {status === "working"
          ? "Generating your preview…"
          : status === "reading"
          ? "Reading your photo…"
          : mockupUrl
          ? "Try this size"
          : "See it on a pillow"}
      </button>

      {mockupUrl && !busy && (
        <button className="btn-text" onClick={startOver} style={{ marginLeft: 12 }}>
          Start over with a different photo
        </button>
      )}

      {status === "error" && <p className="warn">{errorMsg}</p>}
    </main>
  );
}