import Link from "next/link";

const links = [
  { href: "/login", label: "Login" },
  { href: "/register", label: "Register" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/feed", label: "Feed" },
  { href: "/new-post", label: "New Post" },
  { href: "/friends", label: "Friends" },
  { href: "/profile", label: "Profile" },
  { href: "/search", label: "Search" },
];

export default function HomePage() {
  return (
    <main className="page">
      <section className="card space-y-4 sm:space-y-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">24h social</p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-5xl">Share now. Gone in 24 hours.</h1>
        <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
          Snapapp is a private, friend-first feed for photo moments. Every post auto-expires after exactly 24 hours.
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="btn-secondary text-center">
              {link.label}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
