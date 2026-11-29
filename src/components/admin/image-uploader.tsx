"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { resizeImage } from "@/lib/resize-image";

type Props = {
  name: string;
  folder: "bikes" | "posts" | "site";
  initial: string[];
  max?: number;
  /** Single-image mode stores a plain URL string instead of a JSON list. */
  single?: boolean;
  label?: string;
};

export function ImageUploader({ name, folder, initial, max = 10, single = false, label }: Props) {
  const [urls, setUrls] = useState<string[]>(initial.filter(Boolean));
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const dragFrom = useRef<number | null>(null);
  const limit = single ? 1 : max;

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const picked = Array.from(files).slice(0, Math.max(0, limit - urls.length) || (single ? 1 : 0));
    if (!picked.length) {
      setError(`You can add up to ${limit} photos.`);
      return;
    }
    setBusy((b) => b + picked.length);
    for (const original of picked) {
      try {
        const file = await resizeImage(original, 1600);
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", folder);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) throw new Error(data.error ?? "Upload failed");
        setUrls((cur) => (single ? [data.url!] : [...cur, data.url!]));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed");
      } finally {
        setBusy((b) => b - 1);
      }
    }
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= urls.length) return;
    setUrls((cur) => {
      const next = [...cur];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }

  const value = single ? (urls[0] ?? "") : JSON.stringify(urls);

  return (
    <div className="flex flex-col gap-3">
      {label && <span className="text-sm font-medium">{label}</span>}
      <input type="hidden" name={name} value={value} />
      {urls.length < limit || single ? (
        <label
          className="flex cursor-pointer flex-col items-center gap-2 border-2 border-dashed border-[#9e9e9e] p-6 text-center hover:bg-mist"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files.length) upload(e.dataTransfer.files);
          }}
        >
          {busy > 0 ? <Loader2 className="size-7 animate-spin" /> : <ImagePlus className="size-7" />}
          <span className="font-semibold">
            {busy > 0 ? `Uploading ${busy} photo${busy > 1 ? "s" : ""}…` : "Drag photos here or tap to upload"}
          </span>
          <span className="text-xs text-steel">
            JPG, PNG or WebP{single ? "" : `, up to ${limit} photos`}. Photos are resized automatically.
          </span>
          <input
            type="file"
            accept="image/*"
            multiple={!single}
            className="sr-only"
            onChange={(e) => {
              upload(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      ) : null}
      {error && (
        <p role="alert" className="text-sm text-[#9b1c1c]">
          {error}
        </p>
      )}
      {urls.length > 0 && (
        <ul className={`grid gap-3 ${single ? "grid-cols-1 sm:max-w-xs" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"}`}>
          {urls.map((url, i) => (
            <li
              key={url}
              draggable={!single}
              onDragStart={() => (dragFrom.current = i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (dragFrom.current != null) move(dragFrom.current, i);
                dragFrom.current = null;
              }}
              className="flex flex-col border border-line bg-white"
            >
              <div className="relative aspect-[4/3] cursor-grab">
                <Image src={url} alt={`Photo ${i + 1}`} fill sizes="200px" className="object-cover" />
                {!single && i === 0 && <span className="badge absolute top-1.5 left-1.5">Cover</span>}
              </div>
              <div className="flex items-center justify-between border-t border-line">
                {!single && (
                  <div className="flex">
                    <button
                      type="button"
                      onClick={() => move(i, i - 1)}
                      disabled={i === 0}
                      aria-label={`Move photo ${i + 1} earlier`}
                      className="flex size-10 items-center justify-center hover:bg-mist disabled:opacity-30"
                    >
                      <ArrowLeft className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(i, i + 1)}
                      disabled={i === urls.length - 1}
                      aria-label={`Move photo ${i + 1} later`}
                      className="flex size-10 items-center justify-center hover:bg-mist disabled:opacity-30"
                    >
                      <ArrowRight className="size-4" />
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setUrls((cur) => cur.filter((u) => u !== url))}
                  aria-label={`Remove photo ${i + 1}`}
                  className="ml-auto flex size-10 items-center justify-center text-[#9b1c1c] hover:bg-mist"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {!single && urls.length > 1 && (
        <p className="text-xs text-steel">Drag photos or use the arrows to reorder. The first photo is the cover.</p>
      )}
    </div>
  );
}
