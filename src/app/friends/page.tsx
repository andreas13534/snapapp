import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import FriendsClient from "./friends-client";

export default async function FriendsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/login");
  }

  const [incoming, outgoing, friends] = await Promise.all([
    prisma.friendRequest.findMany({
      where: { toUserId: session.user.id, status: "PENDING" },
      include: { fromUser: { select: { username: true, name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.friendRequest.findMany({
      where: { fromUserId: session.user.id, status: "PENDING" },
      include: { toUser: { select: { username: true, name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.friendship.findMany({
      where: { userId: session.user.id },
      include: { friend: { select: { username: true, name: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return <FriendsClient initialIncoming={incoming} initialOutgoing={outgoing} initialFriends={friends} />;
}
