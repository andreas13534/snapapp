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
  request: Request,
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

  const body = await request.json();
  const text = String(body.text ?? "").trim();
  if (!text) {
    return NextResponse.json({ error: "Comment text required." }, { status: 400 });
  }

  const comment = await prisma.comment.create({
    data: {
      postId,
      userId: session.user.id,
      text,
    },
    include: {
      user: { select: { id: true, username: true, name: true } },
    },
  });

  return NextResponse.json({ comment }, { status: 201 });
}
