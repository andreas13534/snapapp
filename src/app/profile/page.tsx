import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "./profile-form";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { email: true, username: true, name: true, image: true },
  });

  return (
    <main className="page space-y-6">
      <section className="card space-y-4">
        <h1 className="section-title">Profile</h1>
        <p className="text-sm text-slate-600">Email: {user?.email}</p>
        {!user?.username ? <p className="rounded-xl bg-amber-100 px-3 py-2 text-sm text-amber-900">Set your username to continue.</p> : null}
        <ProfileForm initialUsername={user?.username ?? ""} initialName={user?.name ?? ""} initialImage={user?.image ?? ""} />
      </section>

      <section className="card">
        <Link href="/search" className="text-sm font-medium text-slate-800 underline">
          Search users
        </Link>
      </section>
    </main>
  );
}
