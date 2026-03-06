import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import FeedClient from "./feed-client";

export default async function FeedPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/login");
  }

  const friendships = await prisma.friendship.findMany({
    where: { userId: session.user.id },
    select: { friendId: true },
  });

  const friendIds = friendships.map((item) => item.friendId);

  const posts = await prisma.post.findMany({
    where: {
      userId: { in: friendIds },
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, username: true, name: true, image: true } },
      likes: { select: { userId: true } },
      comments: {
        include: { user: { select: { id: true, username: true, name: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  const mapped = posts.map((post) => ({
    id: post.id,
    imageUrl: post.imageUrl,
    caption: post.caption,
    createdAt: post.createdAt.toISOString(),
    expiresAt: post.expiresAt.toISOString(),
    user: post.user,
    likesCount: post.likes.length,
    likedByMe: post.likes.some((like) => like.userId === session.user.id),
    comments: post.comments.map((comment) => ({
      id: comment.id,
      text: comment.text,
      user: comment.user,
    })),
  }));

  return <FeedClient initialPosts={mapped} />;
}

