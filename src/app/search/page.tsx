import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/login");
  }

  const { q = "" } = await searchParams;
  const term = q.trim().toLowerCase();

  const users =
    term.length > 0
      ? await prisma.user.findMany({
          where: {
            username: { contains: term, mode: "insensitive" },
            NOT: { id: session.user.id },
          },
          orderBy: { username: "asc" },
          take: 20,
          select: { id: true, username: true, name: true },
        })
      : [];

  return (
    <main className="page space-y-6">
      <section className="card space-y-4">
        <h1 className="section-title">Search users</h1>
        <form action="/search" className="flex flex-col gap-2 sm:flex-row">
          <input name="q" className="input" placeholder="Search by username" defaultValue={q} />
          <button className="btn-primary" type="submit">
            Search
          </button>
        </form>
      </section>

      <section className="card">
        <ul className="space-y-2">
          {users.map((user) => (
            <li key={user.id} className="rounded-xl border border-slate-200 p-3">
              <p className="text-sm font-semibold text-slate-900">@{user.username}</p>
              <p className="text-sm text-slate-600">{user.name || "No display name"}</p>
            </li>
          ))}
          {users.length === 0 ? <li className="text-sm text-slate-500">No matching users.</li> : null}
        </ul>
      </section>

      <Link href="/profile" className="text-sm font-medium text-slate-800 underline">
        Back to profile
      </Link>
    </main>
  );
}
