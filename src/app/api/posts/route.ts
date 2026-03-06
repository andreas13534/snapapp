import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { uploadImage } from "@/lib/storage";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const caption = String(formData.get("caption") ?? "").trim();
  const file = formData.get("image");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Image is required." }, { status: 400 });
  }

  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "Only image files are allowed." }, { status: 400 });
  }

  if (file.size > 8 * 1024 * 1024) {
    return NextResponse.json({ error: "Image is too large (max 8MB)." }, { status: 400 });
  }

  const { key, imageUrl } = await uploadImage(file);
  const createdAt = new Date();

  const debugExpiryRaw = formData.get("debugExpiryMinutes");
  const debugMinutes = Number(debugExpiryRaw ?? NaN);
  const canUseDebug = process.env.NODE_ENV !== "production" && Number.isFinite(debugMinutes) && debugMinutes > 0;

  const expiresAt = canUseDebug
    ? new Date(createdAt.getTime() + Math.round(debugMinutes * 60_000))
    : new Date(createdAt.getTime() + 24 * 60 * 60 * 1000);

  const post = await prisma.post.create({
    data: {
      userId: session.user.id,
      imageUrl,
      storageKey: key,
      caption,
      createdAt,
      expiresAt,
    },
    select: {
      id: true,
      imageUrl: true,
      storageKey: true,
      caption: true,
      createdAt: true,
      expiresAt: true,
    },
  });

  return NextResponse.json({ post }, { status: 201 });
}
