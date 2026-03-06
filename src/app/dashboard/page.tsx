import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { LogoutButton } from "@/components/logout-button";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="page">
      <section className="card space-y-4">
        <h1 className="section-title">Dashboard</h1>
        <p className="text-sm text-slate-700">Signed in as {session.user.email}</p>
        <LogoutButton />
      </section>
    </main>
  );
}
