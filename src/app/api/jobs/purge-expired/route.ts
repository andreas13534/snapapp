import { NextResponse } from "next/server";
import { purgeExpiredPosts } from "@/lib/jobs/purge-expired";

export async function POST(request: Request) {
  const secret = request.headers.get("x-cron-secret");
  if (!process.env.CRON_SECRET || secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await purgeExpiredPosts(new Date());
  return NextResponse.json(result, { status: 200 });
}
