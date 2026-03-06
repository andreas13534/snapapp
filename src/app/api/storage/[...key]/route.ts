import mime from "mime-types";
import { NextResponse } from "next/server";
import { readLocalImage } from "@/lib/storage";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string[] }> },
) {
  const { key } = await params;
  const storageKey = key.join("/");

  try {
    const bytes = await readLocalImage(storageKey);
    const contentType = mime.lookup(storageKey) || "application/octet-stream";
    return new NextResponse(bytes, {
      headers: {
        "Content-Type": String(contentType),
        "Cache-Control": "public, max-age=60",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
