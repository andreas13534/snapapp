import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
      likes: { select: { id: true, userId: true } },
      comments: {
        include: {
          user: { select: { id: true, username: true, name: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  const mapped = posts.map((post) => ({
    id: post.id,
    imageUrl: post.imageUrl,
    caption: post.caption,
    createdAt: post.createdAt,
    expiresAt: post.expiresAt,
    user: post.user,
    likesCount: post.likes.length,
    likedByMe: post.likes.some((like) => like.userId === session.user.id),
    comments: post.comments.map((comment) => ({
      id: comment.id,
      text: comment.text,
      createdAt: comment.createdAt,
      user: comment.user,
    })),
  }));

  return NextResponse.json({ posts: mapped }, { status: 200 });
}
