"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <main className="page">
      <section className="card mx-auto w-full max-w-xl space-y-5">
        <h1 className="section-title">Login</h1>
        <form
          className="space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");
            setLoading(true);

            const result = await signIn("credentials", {
              email,
              password,
              redirect: false,
            });

            setLoading(false);
            if (result?.error) {
              setError("Invalid login.");
              return;
            }

            router.replace("/dashboard");
          }}
        >
          <input className="input" type="email" placeholder="Email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <input className="input" type="password" placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          <button className="btn-primary w-full" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Continue with email"}
          </button>
        </form>
        <button className="btn-secondary w-full" type="button" onClick={() => signIn("google", { callbackUrl: "/dashboard" })}>
          Continue with Google
        </button>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <Link href="/register" className="text-sm text-slate-700 underline">
          No account yet? Register.
        </Link>
      </section>
    </main>
  );
}
