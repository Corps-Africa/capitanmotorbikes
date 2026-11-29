export function formatPrice(price: number | null | undefined) {
  if (price == null) return "Call for price";
  return `GH₵ ${price.toLocaleString("en-GH")}`;
}

export function formatNumber(n: number | null | undefined) {
  return n == null ? "" : n.toLocaleString("en-GH");
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Digits only, for wa.me links. Accepts "+233 24 000 0000" or "024 000 0000". */
export function whatsappDigits(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("0") && d.length === 10) d = `233${d.slice(1)}`;
  return d;
}

export function whatsappLink(number: string, text?: string) {
  const d = whatsappDigits(number);
  const base = d ? `https://wa.me/${d}` : "https://wa.me/";
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function telLink(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function siteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export function bikeSpecLine(b: {
  engineCc: number | null;
  year: number | null;
  mileageKm: number | null;
}) {
  return [
    b.engineCc ? `${b.engineCc}cc` : null,
    b.year ? String(b.year) : null,
    b.mileageKm != null ? `${formatNumber(b.mileageKm)} km` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

export function paragraphs(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function formatDate(d: Date | string | null | undefined) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
