import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Check, Phone, Repeat } from "lucide-react";
import { RidingLoader } from "@/components/riding-loader";
import { BikeCard } from "@/components/bike-card";
import { BikeGallery } from "@/components/bike-gallery";
import { ContactBar } from "@/components/contact-bar";
import { WhatsAppIcon } from "@/components/icons";
import { getBikeBySlug, getSettings, getSimilarBikes } from "@/lib/data";
import {
  bikeSpecLine,
  formatNumber,
  formatPrice,
  paragraphs,
  siteUrl,
  telLink,
  whatsappLink,
} from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const bike = await getBikeBySlug(slug);
  if (!bike) return { title: "Motorbike not found" };
  const description = `${bike.title} for sale in Tamale. ${bikeSpecLine(bike)}. ${formatPrice(bike.price)}.`;
  return {
    title: bike.title,
    description,
    openGraph: {
      title: `${bike.title} · ${formatPrice(bike.price)}`,
      description,
      images: bike.images[0] ? [{ url: bike.images[0].url }] : undefined,
    },
  };
}

export default function BikePage({ params }: Props) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <BikeDetail params={params} />
    </Suspense>
  );
}

async function BikeDetail({ params }: Props) {
  const { slug } = await params;
  const [bike, s] = await Promise.all([getBikeBySlug(slug), getSettings()]);
  if (!bike) notFound();
  const similar = await getSimilarBikes(bike.id, bike.categoryId);

  const url = `${siteUrl()}/motorbikes/${bike.slug}`;
  const message = `Hi Capitan, I'm interested in the ${bike.title} (${formatPrice(bike.price)}). ${url}`;
  const specs: [string, string][] = [
    ["Brand", bike.brand?.name ?? ""],
    ["Model", bike.model],
    ["Year", bike.year ? String(bike.year) : ""],
    ["Engine", bike.engineCc ? `${bike.engineCc}cc` : ""],
    ["Mileage", bike.mileageKm != null ? `${formatNumber(bike.mileageKm)} km` : ""],
    ["Condition", bike.condition === "new" ? "New" : "Used"],
    ["Colour", bike.colour],
    ["Papers", bike.papers],
    ["Category", bike.category?.name ?? ""],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <>
      <div className="container-x pt-6">
        <nav aria-label="Breadcrumb" className="text-[13px] text-steel">
          <Link href="/" className="hover:underline">
            Home
          </Link>{" "}
          /{" "}
          <Link href="/motorbikes" className="hover:underline">
            Motorbikes
          </Link>{" "}
          / {bike.title}
        </nav>
      </div>

      <section className="container-x grid gap-10 pt-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <BikeGallery images={bike.images.map((im) => im.url)} title={bike.title} />

        <div className="flex flex-col gap-4">
          <div className="flex gap-2">
            <span className="badge">{bike.condition}</span>
            <span className="badge-outline">{bike.status}</span>
          </div>
          <h1 className="anim-rise display text-5xl leading-none sm:text-[52px]">{bike.title}</h1>
          <p className="text-steel">
            {[bikeSpecLine(bike), bike.colour].filter(Boolean).join(" · ")}
          </p>
          <p className="font-display text-[44px] font-bold">{formatPrice(bike.price)}</p>
          {bike.status === "sold" && (
            <p className="border border-ink p-3 font-semibold">
              This bike has been sold. Ask us about similar bikes.
            </p>
          )}
          <div className="mt-2 flex flex-col gap-2.5">
            <a href={whatsappLink(s.whatsapp, message)} className="group btn-dark min-h-14 text-base">
              <WhatsAppIcon /> Enquire on WhatsApp
            </a>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              {s.phone && (
                <a href={telLink(s.phone)} className="btn-outline min-h-13 flex-1">
                  <Phone className="size-4" /> Call {s.phone}
                </a>
              )}
              {bike.swapAccepted && (
                <Link
                  href={`/sell-swap?mode=swap&want=${encodeURIComponent(bike.title)}`}
                  className="btn-outline min-h-13 flex-1"
                >
                  <Repeat className="size-4" /> Swap my bike for this
                </Link>
              )}
            </div>
          </div>
          <ul className="mt-2 flex flex-col gap-2.5 border border-line p-4 text-sm">
            <li className="flex items-center gap-2.5">
              <Check className="size-4 shrink-0" /> View it at our Tamale shop
            </li>
            {bike.swapAccepted && (
              <li className="flex items-center gap-2.5">
                <Check className="size-4 shrink-0" /> Swap accepted on this bike
              </li>
            )}
            <li className="flex items-center gap-2.5">
              <Check className="size-4 shrink-0" /> Ask us about delivery to other regions
            </li>
          </ul>
        </div>
      </section>

      <section className="container-x grid gap-10 pt-14 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <h2 className="display text-3xl">About this bike</h2>
          {bike.description ? (
            paragraphs(bike.description).map((p, i) => (
              <p key={i} className="leading-relaxed whitespace-pre-line text-[#444]">
                {p}
              </p>
            ))
          ) : (
            <p className="text-steel">Message us on WhatsApp for more details about this bike.</p>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="display text-3xl">Specifications</h2>
          <dl className="border-t border-line">
            {specs.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-line py-3 text-[15px]">
                <dt className="text-steel">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="container-x py-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <h2 className="display text-4xl">Similar bikes</h2>
            <Link href="/motorbikes" className="text-sm font-semibold hover:underline">
              View all →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((b, i) => (
              <div key={b.id} className="reveal-ride flex [&>article]:w-full" style={{ "--d": i } as React.CSSProperties}>
                <BikeCard bike={b} whatsapp={s.whatsapp} />
              </div>
            ))}
          </div>
        </section>
      )}
      {similar.length === 0 && <div className="pb-16" />}

      <ContactBar
        phone={s.phone}
        whatsapp={s.whatsapp}
        message={message}
        label="Enquire on WhatsApp"
        zClass="z-[45]"
      />
    </>
  );
}

function DetailSkeleton() {
  return (
    <div className="container-x py-8" aria-busy="true">
      <RidingLoader label="Loading bike…" />
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
      <div className="aspect-[4/3] animate-pulse bg-mist" />
      <div className="flex flex-col gap-4">
        <div className="h-12 w-3/4 animate-pulse bg-mist" />
        <div className="h-6 w-1/2 animate-pulse bg-mist" />
        <div className="h-14 w-1/3 animate-pulse bg-mist" />
        <div className="h-14 animate-pulse bg-mist" />
      </div>
      </div>
    </div>
  );
}
