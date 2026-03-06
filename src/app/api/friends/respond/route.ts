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
  const requestId = String(body.requestId ?? "");
  const action = String(body.action ?? "");

  if (!requestId || !["accept", "decline"].includes(action)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const friendRequest = await prisma.friendRequest.findUnique({
    where: { id: requestId },
  });

  if (!friendRequest || friendRequest.toUserId !== session.user.id || friendRequest.status !== "PENDING") {
    return NextResponse.json({ error: "Request not found." }, { status: 404 });
  }

  if (action === "decline") {
    await prisma.friendRequest.update({
      where: { id: requestId },
      data: { status: "DECLINED" },
    });

    return NextResponse.json({ ok: true, status: "DECLINED" }, { status: 200 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.friendRequest.update({
      where: { id: requestId },
      data: { status: "ACCEPTED" },
    });

    await tx.friendship.createMany({
      data: [
        { userId: friendRequest.fromUserId, friendId: friendRequest.toUserId },
        { userId: friendRequest.toUserId, friendId: friendRequest.fromUserId },
      ],
      skipDuplicates: true,
    });
  });

  return NextResponse.json({ ok: true, status: "ACCEPTED" }, { status: 200 });
}
