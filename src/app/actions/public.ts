"use server";

import { z } from "zod";
import { getDb, hasDatabase, schema } from "@/db";
import { saveImage, validateImage } from "@/lib/storage";

export type FormState = { ok: boolean; error?: string } | null;

const phone = z
  .string()
  .trim()
  .min(9, "Please enter a phone number we can reach you on.")
  .max(25);

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  phone,
  message: z.string().trim().min(5, "Please write a short message.").max(2000),
});

const sellSchema = z.object({
  mode: z.enum(["sell", "swap"]),
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  phone,
  brand: z.string().trim().max(60).default(""),
  model: z.string().trim().max(60).default(""),
  year: z.string().trim().max(4).default(""),
  mileage: z.string().trim().max(10).default(""),
  condition: z.string().trim().max(30).default(""),
  askingPrice: z.string().trim().max(12).default(""),
  wantedBike: z.string().trim().max(120).default(""),
  message: z.string().trim().max(2000).default(""),
});

function str(fd: FormData, key: string) {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

function isBot(fd: FormData) {
  // Hidden "website" field: people never see it, bots fill it in.
  return str(fd, "website") !== "";
}

export async function submitContact(_prev: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true };
  const parsed = contactSchema.safeParse({
    name: str(fd, "name"),
    phone: str(fd, "phone"),
    message: str(fd, "message"),
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  if (!hasDatabase()) return { ok: false, error: "The form is not connected yet. Please use WhatsApp." };

  await getDb().insert(schema.enquiries).values({
    type: "contact",
    name: parsed.data.name,
    phone: parsed.data.phone,
    message: parsed.data.message,
  });
  return { ok: true };
}

export async function submitSellSwap(_prev: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true };
  const parsed = sellSchema.safeParse({
    mode: str(fd, "mode") || "sell",
    name: str(fd, "name"),
    phone: str(fd, "phone"),
    brand: str(fd, "brand"),
    model: str(fd, "model"),
    year: str(fd, "year"),
    mileage: str(fd, "mileage"),
    condition: str(fd, "condition"),
    askingPrice: str(fd, "askingPrice"),
    wantedBike: str(fd, "wantedBike"),
    message: str(fd, "message"),
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  if (!hasDatabase()) return { ok: false, error: "The form is not connected yet. Please use WhatsApp." };

  const files = fd
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.size > 0)
    .slice(0, 4);
  for (const f of files) {
    const err = validateImage(f);
    if (err) return { ok: false, error: err };
  }

  let photoUrls: string[] = [];
  try {
    photoUrls = await Promise.all(files.map((f) => saveImage(f, "enquiries")));
  } catch (err) {
    console.error("[sell-swap] photo upload failed", err);
    return { ok: false, error: "We couldn't upload your photos. Try again, or send them on WhatsApp." };
  }

  const d = parsed.data;
  await getDb().insert(schema.enquiries).values({
    type: d.mode,
    name: d.name,
    phone: d.phone,
    message: d.message,
    details: {
      brand: d.brand,
      model: d.model,
      year: d.year,
      mileage: d.mileage,
      condition: d.condition,
      askingPrice: d.askingPrice,
      ...(d.mode === "swap" ? { wantedBike: d.wantedBike } : {}),
    },
    photoUrls,
  });
  return { ok: true };
}
