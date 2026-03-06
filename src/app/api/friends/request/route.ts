import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const toUsername = String(body.toUsername ?? "").trim().toLowerCase();

  if (!toUsername) {
    return NextResponse.json({ error: "Username is required." }, { status: 400 });
  }

  const toUser = await prisma.user.findUnique({
    where: { username: toUsername },
    select: { id: true },
  });

  if (!toUser) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  if (toUser.id === session.user.id) {
    return NextResponse.json({ error: "You cannot add yourself." }, { status: 400 });
  }

  const friendship = await prisma.friendship.findUnique({
    where: {
      userId_friendId: {
        userId: session.user.id,
        friendId: toUser.id,
      },
    },
  });

  if (friendship) {
    return NextResponse.json({ error: "Already friends." }, { status: 409 });
  }

  const existingRequest = await prisma.friendRequest.findFirst({
    where: {
      status: "PENDING",
      OR: [
        { fromUserId: session.user.id, toUserId: toUser.id },
        { fromUserId: toUser.id, toUserId: session.user.id },
      ],
    },
  });

  if (existingRequest) {
    return NextResponse.json({ error: "A pending request already exists." }, { status: 409 });
  }

  const friendRequest = await prisma.friendRequest.create({
    data: {
      fromUserId: session.user.id,
      toUserId: toUser.id,
      status: "PENDING",
    },
  });

  return NextResponse.json({ friendRequest }, { status: 201 });
}
