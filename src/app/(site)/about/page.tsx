import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BannerRider } from "@/components/banner-rider";
import { PhotoPlaceholder } from "@/components/photo-placeholder";
import { getSettings } from "@/lib/data";
import { paragraphs } from "@/lib/format";

export const metadata: Metadata = {
  title: "About us",
  description: "Capitan Motorbikes makes reliable, durable motorbikes affordable in Tamale and across Ghana.",
};

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <>
      <section className="relative overflow-hidden bg-charcoal text-white">
        <BannerRider dark />
        <div className="container-x relative py-12">
          <h1 className="anim-rise display text-5xl sm:text-6xl">{s.aboutTitle}</h1>
        </div>
      </section>
      <section className="reveal container-x grid items-start gap-10 py-12 md:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden">
          {s.aboutImageUrl ? (
            <Image src={s.aboutImageUrl} alt="The Capitan Motorbikes shop" fill sizes="(min-width: 768px) 560px, 100vw" className="object-cover" />
          ) : (
            <PhotoPlaceholder />
          )}
        </div>
        <div className="flex flex-col gap-4">
          {paragraphs(s.aboutText).map((p, i) => (
            <p key={i} className="text-lg leading-relaxed whitespace-pre-line text-[#333]">
              {p}
            </p>
          ))}
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/motorbikes" className="btn-dark">
              Browse motorbikes
            </Link>
            <Link href="/contact" className="btn-outline">
              Visit the shop
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
