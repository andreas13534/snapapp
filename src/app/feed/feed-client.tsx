"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type FeedPost = {
  id: string;
  imageUrl: string;
  caption: string;
  createdAt: string;
  expiresAt: string;
  likesCount: number;
  likedByMe: boolean;
  user: { username: string | null; name: string | null };
  comments: Array<{
    id: string;
    text: string;
    user: { username: string | null; name: string | null };
  }>;
};

function formatRemaining(expiresAt: string, nowMs: number) {
  const diff = new Date(expiresAt).getTime() - nowMs;
  if (diff <= 0) return "expired";

  const totalMinutes = Math.floor(diff / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m left`;
}

export default function FeedClient({
  initialPosts,
}: {
  initialPosts: FeedPost[];
}) {
  const [posts, setPosts] = useState<FeedPost[]>(initialPosts);
  const [error, setError] = useState("");
  const [nowMs, setNowMs] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  async function loadFeed() {
    setRefreshing(true);
    const response = await fetch("/api/feed", { cache: "no-store" });
    const body = await response.json();
    if (!response.ok) {
      setRefreshing(false);
      setError(body.error || "Could not load feed.");
      return;
    }
    setError("");
    setPosts(body.posts || []);
    setRefreshing(false);
  }

  useEffect(() => {
    const boot = setTimeout(() => setNowMs(Date.now()), 0);
    const timer = setInterval(() => {
      setNowMs(Date.now());
      void loadFeed();
    }, 15000);
    return () => {
      clearTimeout(boot);
      clearInterval(timer);
    };
  }, []);

  const visiblePosts = useMemo(
    () => posts.filter((post) => new Date(post.expiresAt).getTime() > nowMs),
    [posts, nowMs],
  );

  return (
    <main className="page space-y-6">
      <section className="card space-y-2">
        <div className="flex items-center justify-between gap-4">
          <h1 className="section-title">Feed</h1>
          <button className="btn-secondary" onClick={() => void loadFeed()} disabled={refreshing}>
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
      </section>

      {visiblePosts.length === 0 ? (
        <section className="card">
          <p className="text-sm text-slate-600">No active friend posts right now.</p>
        </section>
      ) : null}

      <div className="space-y-6">
        {visiblePosts.map((post) => (
          <article key={post.id} className="card space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-900">@{post.user.username || "unknown"}</p>
              <p className="text-xs font-medium text-slate-600">{formatRemaining(post.expiresAt, nowMs)}</p>
            </div>

            <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100" style={{ aspectRatio: "4 / 3" }}>
              <Image src={post.imageUrl} alt="Feed post" fill className="object-cover" unoptimized />
            </div>

            <p className="text-sm text-slate-800">{post.caption}</p>

            <button
              className="btn-secondary"
              onClick={async () => {
                await fetch(`/api/posts/${post.id}/like`, { method: "POST" });
                await loadFeed();
              }}
            >
              {post.likedByMe ? "Unlike" : "Like"} ({post.likesCount})
            </button>

            <form
              className="flex flex-col gap-2 sm:flex-row"
              onSubmit={async (event) => {
                event.preventDefault();
                const form = event.currentTarget;
                const input = form.elements.namedItem("comment") as HTMLInputElement;
                if (!input.value.trim()) return;

                await fetch(`/api/posts/${post.id}/comments`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ text: input.value }),
                });

                input.value = "";
                await loadFeed();
              }}
            >
              <input name="comment" className="input" placeholder="Add comment" />
              <button className="btn-primary" type="submit">
                Send
              </button>
            </form>

            <ul className="space-y-1">
              {post.comments.map((comment) => (
                <li key={comment.id} className="text-sm text-slate-700">
                  <span className="font-semibold text-slate-900">@{comment.user.username || "unknown"}</span>: {comment.text}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </main>
  );
}

