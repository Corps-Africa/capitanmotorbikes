import Image from "next/image";
import Link from "next/link";
import type { BikeCardData } from "@/lib/data";
import { bikeSpecLine, formatPrice, siteUrl, whatsappLink } from "@/lib/format";
import { PhotoPlaceholder } from "./photo-placeholder";

export function BikeCard({ bike, whatsapp }: { bike: BikeCardData; whatsapp: string }) {
  const href = `/motorbikes/${bike.slug}`;
  const msg = `Hi Capitan, I'm interested in the ${bike.title} (${formatPrice(bike.price)}). ${siteUrl()}${href}`;
  return (
    <article className="group flex flex-col border border-line bg-white transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_10px_24px_rgba(0,0,0,0.12)]">
      <Link href={href} className="speed-sweep relative block aspect-[4/3] overflow-hidden border-b border-line">
        {bike.coverUrl ? (
          <Image
            src={bike.coverUrl}
            alt={bike.title}
            fill
            sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <PhotoPlaceholder label="Photo coming soon" />
        )}
        <span className="badge absolute top-2.5 left-2.5">{bike.condition}</span>
        {bike.status === "reserved" && (
          <span className="badge-outline absolute top-2.5 right-2.5">Reserved</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="text-base font-semibold">
          <Link href={href} className="hover:underline">
            {bike.title}
          </Link>
        </h3>
        <p className="text-[13px] text-steel">{bikeSpecLine(bike) || " "}</p>
        <p className="font-display mt-1.5 text-[26px] font-bold">{formatPrice(bike.price)}</p>
        <div className="mt-auto flex gap-2 pt-2.5">
          <Link href={href} className="btn-outline flex-1 px-3">
            Details
          </Link>
          <a href={whatsappLink(whatsapp, msg)} className="btn-dark flex-1 px-3">
            WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}
