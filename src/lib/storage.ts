import "server-only";
import { put, del } from "@vercel/blob";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
/** Local-development photo folder (served by src/app/uploads/[...path]). */
export const LOCAL_UPLOAD_DIR = path.join(process.cwd(), ".local-uploads");

function extFor(type: string) {
  return type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
}

export function validateImage(file: File): string | null {
  if (!ALLOWED.has(file.type)) return "Only JPG, PNG or WebP photos are allowed.";
  if (file.size > MAX_UPLOAD_BYTES) return "Photo is too large (max 4 MB).";
  return null;
}

/**
 * Saves a photo to Vercel Blob. Without a Blob token (local development) it
 * writes to public/uploads so the site still works on a laptop.
 */
export async function saveImage(file: File, folder: string): Promise<string> {
  const name = `${folder}/${randomUUID()}.${extFor(file.type)}`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(name, file, { access: "public", contentType: file.type });
    return blob.url;
  }
  if (process.env.VERCEL) {
    throw new Error("Photo storage is not connected. Add a Blob store in Vercel › Storage.");
  }
  const dest = path.join(LOCAL_UPLOAD_DIR, name);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}

export async function deleteImages(urls: string[]) {
  const blobUrls = urls.filter((u) => u.includes(".blob.vercel-storage.com"));
  const localUrls = urls.filter((u) => u.startsWith("/uploads/"));
  try {
    if (blobUrls.length && process.env.BLOB_READ_WRITE_TOKEN) await del(blobUrls);
    await Promise.all(
      localUrls.map((u) =>
        unlink(path.join(LOCAL_UPLOAD_DIR, u.replace(/^\/uploads\//, ""))).catch(() => undefined),
      ),
    );
  } catch (err) {
    console.error("[storage] delete failed", err);
  }
}
