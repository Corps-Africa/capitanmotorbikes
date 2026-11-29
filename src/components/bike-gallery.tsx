"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PhotoPlaceholder } from "./photo-placeholder";

export function BikeGallery({ images, title }: { images: string[]; title: string }) {
  const [i, setI] = useState(0);
  if (images.length === 0) {
    return (
      <div className="aspect-[4/3] border border-line">
        <PhotoPlaceholder label="Photos coming soon" />
      </div>
    );
  }
  const go = (d: number) => setI((cur) => (cur + d + images.length) % images.length);
  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[4/3] overflow-hidden border border-line bg-mist">
        <Image
          key={images[i]}
          src={images[i]}
          alt={`${title}, photo ${i + 1} of ${images.length}`}
          fill
          priority={i === 0}
          sizes="(min-width: 1024px) 680px, 100vw"
          className="object-cover"
        />
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className="absolute top-1/2 left-2 flex size-11 -translate-y-1/2 items-center justify-center bg-white/90 hover:bg-white"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next photo"
              className="absolute top-1/2 right-2 flex size-11 -translate-y-1/2 items-center justify-center bg-white/90 hover:bg-white"
            >
              <ChevronRight className="size-5" />
            </button>
            <span className="absolute right-3 bottom-3 bg-ink px-2 py-1 text-xs text-white">
              {i + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
          {images.map((src, idx) => (
            <button
              key={src}
              type="button"
              onClick={() => setI(idx)}
              aria-label={`Show photo ${idx + 1}`}
              aria-current={idx === i ? "true" : undefined}
              className={`relative aspect-[4/3] overflow-hidden border ${idx === i ? "border-2 border-ink" : "border-line opacity-80 hover:opacity-100"}`}
            >
              <Image src={src} alt="" fill sizes="110px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
