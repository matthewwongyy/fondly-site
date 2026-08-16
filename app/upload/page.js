"use client";
import { useState } from "react";
import Link from "next/link";

const SIZES = ["40cm", "55cm", "70cm"];

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [size, setSize] = useState("55cm");
  const [status, setStatus] = useState("idle"); // idle | working | done | error
  const [mockupUrl, setMockupUrl] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  function handleFile(f) {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setMockupUrl(null);
    setStatus("idle");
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

  return (
    <main className="wrap upload-page">
      <header className="masthead" style={{ padding: 0, marginBottom: 30 }}>
        <Link href="/" className="mark">Fondly<span>,</span></Link>
      </header>

      <p className="eyebrow">See it before you buy</p>
      <h1>Upload your pet&#39;s photo</h1>
      <p className="lead">A normal phone photo is fine. This takes about ten seconds.</p>

      <label className="file-drop">
        <input
          type="file"
          accept="image/*,.heic,.heif"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        {preview ? (
          <img src={preview} alt="Your uploaded photo" className="file-preview" />
        ) : (
          <span>Tap to choose a photo</span>
        )}
      </label>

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

      <button className="btn" onClick={generate} disabled={!file || status === "working"}>
        {status === "working" ? "Generating your preview…" : "See it on a pillow"}
      </button>

      {status === "error" && <p className="warn">{errorMsg}</p>}

      {mockupUrl && (
        <div className="mockup-result">
          <h2>Here&#39;s a preview</h2>
          <img src={mockupUrl} alt="Generated pillow mockup" />
          <p className="aside">
            This is a preview to check the fit — the print your pillow ships
            with is checked by hand before it&#39;s made.
          </p>
        </div>
      )}
    </main>
  );
}
