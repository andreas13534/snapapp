"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

type CreatedPost = {
  id: string;
  imageUrl: string;
  caption: string;
  createdAt: string;
  expiresAt: string;
};

export default function NewPostPage() {
  const [caption, setCaption] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [createdPost, setCreatedPost] = useState<CreatedPost | null>(null);

  const previewUrl = useMemo(() => (image ? URL.createObjectURL(image) : ""), [image]);

  return (
    <main className="page space-y-6">
      <section className="card space-y-4">
        <h1 className="section-title">New Post</h1>
        <form
          className="space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");
            setCreatedPost(null);

            if (!image) {
              setError("Please select an image.");
              return;
            }

            setLoading(true);
            const formData = new FormData();
            formData.append("caption", caption);
            formData.append("image", image);

            const response = await fetch("/api/posts", {
              method: "POST",
              body: formData,
            });

            const body = await response.json();
            setLoading(false);
            if (!response.ok) {
              setError(body.error || "Failed to create post.");
              return;
            }

            setCreatedPost(body.post);
            setCaption("");
            setImage(null);
          }}
        >
          <input type="file" accept="image/*" onChange={(event) => setImage(event.target.files?.[0] || null)} className="input" required />
          {previewUrl ? (
            <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100" style={{ aspectRatio: "4 / 3" }}>
              <Image src={previewUrl} alt="Preview" fill className="object-cover" unoptimized />
            </div>
          ) : null}
          <textarea className="input min-h-24" placeholder="Caption" value={caption} onChange={(event) => setCaption(event.target.value)} maxLength={240} />
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? "Uploading..." : "Create post"}
          </button>
        </form>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
      </section>

      {createdPost ? (
        <section className="card space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">Created Post</h2>
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100" style={{ aspectRatio: "4 / 3" }}>
            <Image src={createdPost.imageUrl} alt="Uploaded post" fill className="object-cover" unoptimized />
          </div>
          <p className="text-sm text-slate-800">{createdPost.caption}</p>
          <p className="text-xs text-slate-600">Created: {new Date(createdPost.createdAt).toLocaleString()}</p>
          <p className="text-xs text-slate-600">Expires: {new Date(createdPost.expiresAt).toLocaleString()}</p>
        </section>
      ) : null}
    </main>
  );
}
