"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <main className="page">
      <section className="card mx-auto w-full max-w-xl space-y-5">
        <h1 className="section-title">Register</h1>
        <form
          className="space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");
            setLoading(true);

            const response = await fetch("/api/register", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email, password }),
            });

            setLoading(false);
            if (!response.ok) {
              const body = await response.json();
              setError(body.error || "Registration failed.");
              return;
            }

            router.replace("/login");
          }}
        >
          <input className="input" type="email" placeholder="Email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <input className="input" type="password" placeholder="Password (min 8 chars)" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} />
          <button className="btn-primary w-full" type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create account"}
          </button>
        </form>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <Link href="/login" className="text-sm text-slate-700 underline">
          Already registered? Login.
        </Link>
      </section>
    </main>
  );
}
