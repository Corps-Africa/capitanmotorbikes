import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bike,
  Handshake,
  LayoutGrid,
  Repeat,
  ShieldCheck,
  Sprout,
  Tag,
  Truck,
  Wallet,
  Wrench,
} from "lucide-react";
import { BikeCard } from "@/components/bike-card";
import { Marquee } from "@/components/marquee";
import { PhotoPlaceholder } from "@/components/photo-placeholder";
import { RideScene } from "@/components/ride-scene";
import { SectionHeading } from "@/components/section-heading";
import { SonlinkParade } from "@/components/sonlink-parade";
import { CATEGORY_PHOTOS } from "@/lib/sonlink-range";
import { MapEmbed } from "@/components/map-embed";
import { getCategories, getFeaturedBikes, getPublishedPosts, getSettings } from "@/lib/data";
import { formatDate, paragraphs, telLink } from "@/lib/format";

const SERVICES = [
  {
    icon: Tag,
    name: "Buy",
    text: "New and used motorbikes at affordable prices, ready for work, farm or daily rides.",
  },
  {
    icon: Wallet,
    name: "Sell",
    text: "Sell your motorbike quickly. Send us photos and details and we'll make you an offer.",
  },
  {
    icon: Repeat,
    name: "Swap",
    text: "Trade your current bike towards a newer or better one and pay only the difference.",
  },
];

// From Capitan's own flyer: "We deal in".
const DEALS = [
  { icon: ShieldCheck, name: "Brand new", text: "Fresh from the crate, still in the wrapping.", href: "/motorbikes?condition=new" },
  { icon: Wrench, name: "Slightly used", text: "Lightly ridden bikes at lower prices.", href: "/motorbikes?condition=used" },
  { icon: Handshake, name: "Ghana used", text: "Locally used, affordable workhorses.", href: "/motorbikes?condition=used" },
  { icon: Repeat, name: "Swapping allowed", text: "Trade in your bike towards a better one.", href: "/sell-swap?mode=swap" },
];

const CATEGORY_ICONS = [Bike, ShieldCheck, Truck, Sprout, Repeat, LayoutGrid];

export default async function HomePage() {
  const [s, featured, categories, posts] = await Promise.all([
    getSettings(),
    getFeaturedBikes(8),
    getCategories(),
    getPublishedPosts(3),
  ]);

  const shortcuts =
    categories.length > 0
      ? categories.slice(0, 5).map((c) => ({
          name: c.name,
          sub: c.description,
          href: `/motorbikes?category=${c.slug}`,
          photo: CATEGORY_PHOTOS[c.slug] as string | undefined,
        }))
      : [
          { name: "New bikes", sub: "Straight from supplier", href: "/motorbikes?condition=new", photo: undefined },
          { name: "Used bikes", sub: "Checked & affordable", href: "/motorbikes?condition=used", photo: undefined },
          { name: "Swap deals", sub: "Trade in your bike", href: "/sell-swap", photo: undefined },
        ];
  shortcuts.push({ name: "All bikes", sub: "Browse everything", href: "/motorbikes", photo: undefined });

  return (
    <>
      {/* Hero */}
      <section className="bg-charcoal text-white">
        <div className="container-x grid items-center gap-10 py-12 md:py-16 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <span
              className="anim-rise text-[13px] font-semibold tracking-[0.18em] text-[#d4d4d4] uppercase"
              style={{ "--d": 0 } as React.CSSProperties}
            >
              {s.heroEyebrow}
            </span>
            <h1
              className="anim-rise display text-5xl leading-[0.95] sm:text-6xl lg:text-[72px]"
              style={{ "--d": 1 } as React.CSSProperties}
            >
              {s.heroTitle}
            </h1>
            <p
              className="anim-rise max-w-[480px] text-lg leading-relaxed text-[#d4d4d4]"
              style={{ "--d": 2 } as React.CSSProperties}
            >
              {s.heroSubtitle}
            </p>
            <div className="anim-rise flex flex-wrap gap-3" style={{ "--d": 3 } as React.CSSProperties}>
              <Link href="/motorbikes" className="group btn-light min-h-13 px-6 text-base">
                Browse motorbikes <ArrowRight className="rev-arrow size-4" />
              </Link>
              <Link href="/sell-swap" className="btn-outline-light min-h-13 px-6 text-base">
                Sell or swap your bike
              </Link>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden">
            <RideScene photo={s.heroImageUrl || undefined} alt="Motorbike at Capitan Motorbikes" priority />
          </div>
        </div>
      </section>
      <Marquee />

      {/* Category shortcuts */}
      <section className="container-x pt-10">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {shortcuts.map((c, i) => {
            const Icon = CATEGORY_ICONS[i % CATEGORY_ICONS.length];
            return (
              <Link
                key={c.href + c.name}
                href={c.href}
                className="reveal-ride group flex flex-col items-center gap-2 border border-line p-4 text-center transition-colors hover:border-ink hover:bg-mist"
                style={{ "--d": i } as React.CSSProperties}
              >
                {c.photo ? (
                  <span className="relative block aspect-[4/3] w-full">
                    <Image src={c.photo} alt="" fill sizes="180px" className="wheelie object-contain" />
                  </span>
                ) : (
                  <span className="flex aspect-[4/3] w-full items-center justify-center">
                    <Icon
                      className="size-9 stroke-[1.5] transition-transform duration-300 group-hover:-translate-x-1 group-hover:-rotate-6"
                      aria-hidden="true"
                    />
                  </span>
                )}
                <span className="text-[15px] font-semibold">{c.name}</span>
                {c.sub && <span className="text-xs text-steel">{c.sub}</span>}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured */}
      <section className="container-x pt-16">
        <SectionHeading title="Featured motorbikes" href="/motorbikes" linkLabel="View all bikes" />
        {featured.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((b, i) => (
              <div key={b.id} className="reveal-ride flex [&>article]:w-full" style={{ "--d": i % 4 } as React.CSSProperties}>
                <BikeCard bike={b} whatsapp={s.whatsapp} />
              </div>
            ))}
          </div>
        ) : (
          <p className="border border-dashed border-[#9e9e9e] p-8 text-center text-steel">
            New stock is on the way. Message us on WhatsApp to ask what&apos;s available today.
          </p>
        )}
      </section>

      <SonlinkParade whatsapp={s.whatsapp} />

      {/* Services */}
      <section className="container-x pt-16">
        <SectionHeading title="What we do" />
        <div className="grid gap-5 md:grid-cols-3">
          {SERVICES.map(({ icon: Icon, name, text }, i) => (
            <div
              key={name}
              className="reveal-ride group flex flex-col gap-3 border border-line p-6 transition-colors hover:border-ink"
              style={{ "--d": i } as React.CSSProperties}
            >
              <Icon
                className="size-9 stroke-[1.5] transition-transform duration-300 group-hover:-translate-x-1.5"
                aria-hidden="true"
              />
              <h3 className="display text-[26px]">{name}</h3>
              <p className="leading-relaxed text-[#444]">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Capitan */}
      <section className="container-x pt-16">
        <div className="reveal border border-line bg-mist p-8">
          <h2 className="display mb-5 text-2xl">We deal in</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {DEALS.map(({ icon: Icon, name, text, href }) => (
              <Link key={name} href={href} className="group flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center bg-ink text-white transition-transform duration-300 group-hover:-translate-x-1">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-semibold group-hover:underline">{name}</span>
                  <span className="block text-[13px] text-steel">{text}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sell / swap CTA */}
      <section className="container-x pt-16">
        <div className="reveal grid items-center bg-charcoal text-white md:grid-cols-2">
          <div className="relative aspect-[16/10] md:aspect-auto md:h-full md:min-h-[280px]">
            <RideScene riderWidth="34%" sizes="(min-width: 768px) 600px, 100vw" />
          </div>
          <div className="flex flex-col gap-4 p-8 md:p-10">
            <h2 className="display text-4xl md:text-[44px]">Got a bike to sell or swap?</h2>
            <p className="leading-relaxed text-[#d4d4d4]">
              Send us photos and a few details. We&apos;ll reply with an offer or a swap option.
            </p>
            <Link href="/sell-swap" className="group btn-light min-h-13 self-start px-6 text-base">
              Get an offer <ArrowRight className="rev-arrow size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="reveal container-x grid items-center gap-10 pt-16 md:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden">
          {s.aboutImageUrl ? (
            <Image
              src={s.aboutImageUrl}
              alt="The Capitan Motorbikes shop"
              fill
              sizes="(min-width: 768px) 560px, 100vw"
              className="object-cover"
            />
          ) : (
            <PhotoPlaceholder />
          )}
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="display text-4xl sm:text-[40px]">{s.aboutTitle}</h2>
          {paragraphs(s.aboutText)
            .slice(0, 2)
            .map((p, i) => (
              <p key={i} className="leading-relaxed text-[#444]">
                {p}
              </p>
            ))}
          <Link href="/about" className="text-sm font-semibold hover:underline">
            Read our story →
          </Link>
        </div>
      </section>

      {/* News */}
      {posts.length > 0 && (
        <section className="container-x pt-16">
          <SectionHeading title="News & updates" href="/news" linkLabel="All posts" />
          <div className="grid gap-6 md:grid-cols-3">
            {posts.map((p, i) => (
              <Link
                key={p.id}
                href={`/news/${p.slug}`}
                className="reveal-ride group flex flex-col gap-2.5"
                style={{ "--d": i } as React.CSSProperties}
              >
                <div className="speed-sweep relative aspect-[16/10] overflow-hidden border border-line">
                  {p.coverUrl ? (
                    <Image src={p.coverUrl} alt="" fill sizes="(min-width: 768px) 380px, 100vw" className="object-cover" />
                  ) : (
                    <PhotoPlaceholder />
                  )}
                </div>
                <span className="text-xs text-steel">{formatDate(p.publishedAt)}</span>
                <span className="text-[17px] font-semibold group-hover:underline">{p.title}</span>
                {p.excerpt && <span className="line-clamp-2 text-sm text-steel">{p.excerpt}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Visit */}
      <section className="reveal container-x grid gap-6 py-16 lg:grid-cols-3">
        <div className="min-h-[320px] border border-line lg:col-span-2">
          <MapEmbed query={s.mapQuery} />
        </div>
        <div className="flex flex-col gap-3 border border-line p-6">
          <h2 className="display text-3xl">Visit the shop</h2>
          <p>{s.address}</p>
          <p>{s.hoursWeekdays}</p>
          <p>{s.hoursSunday}</p>
          {s.phone && (
            <a href={telLink(s.phone)} className="hover:underline">
              {s.phone}
            </a>
          )}
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.mapQuery)}`}
            className="btn-dark mt-auto min-h-12"
          >
            Get directions
          </a>
        </div>
      </section>
    </>
  );
}
