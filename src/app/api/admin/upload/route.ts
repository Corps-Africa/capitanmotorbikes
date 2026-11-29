import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { saveImage, validateImage } from "@/lib/storage";

const FOLDERS = new Set(["bikes", "posts", "site"]);

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const form = await request.formData();
  const file = form.get("file");
  const folderRaw = String(form.get("folder") ?? "bikes");
  const folder = FOLDERS.has(folderRaw) ? folderRaw : "bikes";
  if (!(file instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });

  const err = validateImage(file);
  if (err) return NextResponse.json({ error: err }, { status: 400 });

  try {
    const url = await saveImage(file, folder);
    return NextResponse.json({ url });
  } catch (e) {
    console.error("[upload]", e);
    const message = e instanceof Error ? e.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
