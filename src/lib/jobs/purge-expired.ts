import { prisma } from "@/lib/prisma";
import { deleteImage } from "@/lib/storage";

export async function purgeExpiredPosts(now = new Date()) {
  const expiredPosts = await prisma.post.findMany({
    where: { expiresAt: { lte: now } },
    select: { id: true, storageKey: true, expiresAt: true },
    take: 200,
  });

  const deletedPostIds: string[] = [];

  for (const post of expiredPosts) {
    await prisma.$transaction(async (tx) => {
      await tx.like.deleteMany({ where: { postId: post.id } });
      await tx.comment.deleteMany({ where: { postId: post.id } });
      await tx.post.delete({ where: { id: post.id } });
    });

    await deleteImage(post.storageKey);
    deletedPostIds.push(post.id);
  }

  return {
    deletedCount: deletedPostIds.length,
    deletedPostIds,
    processedAt: now.toISOString(),
  };
}
