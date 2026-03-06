import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

async function canInteract(userId: string, postId: string) {
  const post = await prisma.post.findUnique({ where: { id: postId }, select: { userId: true, expiresAt: true } });
  if (!post || post.expiresAt <= new Date()) return false;
  if (post.userId === userId) return true;

  const friendship = await prisma.friendship.findUnique({
    where: {
      userId_friendId: {
        userId,
        friendId: post.userId,
      },
    },
  });

  return Boolean(friendship);
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: postId } = await params;

  if (!(await canInteract(session.user.id, postId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const existing = await prisma.like.findUnique({
    where: {
      postId_userId: {
        postId,
        userId: session.user.id,
      },
    },
  });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
  } else {
    await prisma.like.create({ data: { postId, userId: session.user.id } });
  }

  const likesCount = await prisma.like.count({ where: { postId } });
  return NextResponse.json({ liked: !existing, likesCount }, { status: 200 });
}
