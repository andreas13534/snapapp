import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

const storageDir = path.join(process.cwd(), "storage");
const driver = process.env.STORAGE_DRIVER || "local";

function extensionFromMime(type: string) {
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  if (type === "image/gif") return "gif";
  return "jpg";
}

function getS3Client() {
  return new S3Client({
    region: process.env.S3_REGION || "auto",
    endpoint: process.env.S3_ENDPOINT,
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID || "",
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
    },
  });
}

export async function uploadImage(file: File) {
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = extensionFromMime(file.type);
  const key = `${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${ext}`;

  if (driver === "s3") {
    const bucket = process.env.S3_BUCKET;
    if (!bucket) throw new Error("Missing S3_BUCKET");

    const client = getS3Client();
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: bytes,
        ContentType: file.type,
      }),
    );

    const baseUrl = process.env.S3_PUBLIC_BASE_URL;
    const imageUrl = baseUrl ? `${baseUrl}/${key}` : `/api/storage/${key}`;
    return { key, imageUrl };
  }

  const filePath = path.join(storageDir, key);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, bytes);

  return { key, imageUrl: `/api/storage/${key}` };
}

export async function deleteImage(storageKey: string) {
  if (!storageKey) return;

  if (driver === "s3") {
    const bucket = process.env.S3_BUCKET;
    if (!bucket) return;
    const client = getS3Client();
    await client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: storageKey,
      }),
    );
    return;
  }

  const filePath = path.join(storageDir, storageKey);
  await fs.rm(filePath, { force: true });
}

export async function readLocalImage(storageKey: string) {
  const filePath = path.join(storageDir, storageKey);
  return fs.readFile(filePath);
}
