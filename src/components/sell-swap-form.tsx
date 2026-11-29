"use client";

import { useActionState, useRef, useState, startTransition } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { submitSellSwap, type FormState } from "@/app/actions/public";
import { resizeImage } from "@/lib/resize-image";
import { WhatsAppIcon } from "./icons";

type Photo = { file: File; preview: string };

export function SellSwapForm({
  initialMode,
  wanted,
  whatsappHref,
}: {
  initialMode: "sell" | "swap";
  wanted: string;
  whatsappHref: string;
}) {
  const [mode, setMode] = useState<"sell" | "swap">(initialMode);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [state, formAction, pending] = useActionState<FormState, FormData>(submitSellSwap, null);
  const formRef = useRef<HTMLFormElement>(null);

  async function addPhotos(list: FileList | null) {
    if (!list) return;
    setPreparing(true);
    const room = 4 - photos.length;
    const picked = Array.from(list).slice(0, room);
    const resized = await Promise.all(picked.map((f) => resizeImage(f, 1400)));
    setPhotos((cur) => [...cur, ...resized.map((file) => ({ file, preview: URL.createObjectURL(file) }))]);
    setPreparing(false);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.delete("photoPicker");
    fd.set("mode", mode);
    photos.forEach((p) => fd.append("photos", p.file));
    startTransition(() => formAction(fd));
  }

  if (state?.ok) {
    return (
      <div className="flex flex-col gap-4 border border-ink p-8" role="status">
        <h2 className="display text-3xl">Thanks, we&apos;ve got your details</h2>
        <p className="leading-relaxed text-[#444]">
          We&apos;ll call or WhatsApp you soon with an offer{mode === "swap" ? " or swap option" : ""}. If
          it&apos;s urgent, message us directly.
        </p>
        <a href={whatsappHref} className="btn-dark self-start">
          <WhatsAppIcon className="size-4" /> Message us on WhatsApp
        </a>
      </div>
    );
  }

  const tab = (m: "sell" | "swap", label: string) => (
    <button
      type="button"
      onClick={() => setMode(m)}
      aria-pressed={mode === m}
      className={`min-h-12 border border-ink font-semibold ${mode === m ? "bg-ink text-white" : "bg-white text-ink hover:bg-mist"}`}
    >
      {label}
    </button>
  );

  return (
    <form ref={formRef} onSubmit={onSubmit} className="flex flex-col gap-5 border border-line p-5 sm:p-7">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold">I want to</span>
        <div role="group" aria-label="Sell or swap" className="grid grid-cols-2">
          {tab("sell", "Sell my bike")}
          {tab("swap", "Swap my bike")}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          Your name *
          <input name="name" required autoComplete="name" className="input" />
        </label>
        <label className="field">
          Phone / WhatsApp *
          <input name="phone" type="tel" required autoComplete="tel" placeholder="024 000 0000" className="input" />
        </label>
        <label className="field">
          Brand
          <input name="brand" className="input" />
        </label>
        <label className="field">
          Model
          <input name="model" className="input" />
        </label>
        <label className="field">
          Year
          <input name="year" type="number" inputMode="numeric" min={1980} max={2100} className="input" />
        </label>
        <label className="field">
          Mileage (km)
          <input name="mileage" type="number" inputMode="numeric" min={0} className="input" />
        </label>
        <label className="field">
          Condition
          <select name="condition" className="input" defaultValue="Good">
            <option>Very good</option>
            <option>Good</option>
            <option>Fair</option>
            <option>Needs repair</option>
          </select>
        </label>
        <label className="field">
          Asking price (GH₵, optional)
          <input name="askingPrice" type="number" inputMode="numeric" min={0} className="input" />
        </label>
      </div>

      {mode === "swap" && (
        <label className="field">
          Which bike would you like in exchange?
          <input
            name="wantedBike"
            defaultValue={wanted}
            placeholder="Pick from our stock or describe it"
            className="input"
          />
        </label>
      )}

      <label className="field">
        Anything else we should know?
        <textarea name="message" rows={4} className="input py-2.5" />
      </label>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Photos (up to 4)</span>
        {photos.length > 0 && (
          <ul className="grid grid-cols-4 gap-2">
            {photos.map((p, i) => (
              <li key={p.preview} className="relative aspect-square border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.preview} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                <button
                  type="button"
                  aria-label={`Remove photo ${i + 1}`}
                  onClick={() => setPhotos((cur) => cur.filter((_, idx) => idx !== i))}
                  className="absolute top-1 right-1 flex size-8 items-center justify-center border border-[#bdbdbd] bg-white"
                >
                  <X className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {photos.length < 4 && (
          <label className="flex cursor-pointer flex-col items-center gap-2 border border-dashed border-[#9e9e9e] p-6 text-center hover:bg-mist">
            {preparing ? <Loader2 className="size-7 animate-spin" /> : <ImagePlus className="size-7" />}
            <span className="text-sm">Tap to add photos: front, side, engine, papers</span>
            <input
              name="photoPicker"
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(e) => {
                addPhotos(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </div>

      {/* Honeypot: hidden from people, catches spam bots */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state?.error && (
        <p role="alert" className="border border-[#9b1c1c] bg-[#fdf2f2] p-3 text-sm text-[#9b1c1c]">
          {state.error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending || preparing} className="btn-dark min-h-13 px-7">
          {pending && <Loader2 className="size-4 animate-spin" />}
          {pending ? "Sending…" : "Send details"}
        </button>
        <a href={whatsappHref} className="btn-outline min-h-13">
          Or send on WhatsApp
        </a>
      </div>
    </form>
  );
}
