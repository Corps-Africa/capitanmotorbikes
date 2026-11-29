import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BannerRider } from "@/components/banner-rider";
import { PhotoPlaceholder } from "@/components/photo-placeholder";
import { getPublishedPosts } from "@/lib/data";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "News & updates",
  description: "New arrivals, offers and motorbike tips from Capitan Motorbikes.",
};

export default async function NewsPage() {
  const posts = await getPublishedPosts();
  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-mist">
        <BannerRider />
        <div className="container-x relative py-10">
          <h1 className="anim-rise display text-5xl sm:text-[56px]">News &amp; updates</h1>
        </div>
      </section>
      <section className="container-x py-10">
        {posts.length === 0 ? (
          <p className="border border-dashed border-[#9e9e9e] p-10 text-center text-steel">
            No posts yet. Check back soon for new arrivals and offers.
          </p>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p, i) => (
              <Link
                key={p.id}
                href={`/news/${p.slug}`}
                className="reveal-ride group flex flex-col gap-2.5"
                style={{ "--d": i % 3 } as React.CSSProperties}
              >
                <div className="speed-sweep relative aspect-[16/10] overflow-hidden border border-line">
                  {p.coverUrl ? (
                    <Image src={p.coverUrl} alt="" fill sizes="(min-width: 1024px) 380px, 100vw" className="object-cover" />
                  ) : (
                    <PhotoPlaceholder />
                  )}
                </div>
                <span className="text-xs text-steel">{formatDate(p.publishedAt)}</span>
                <h2 className="text-lg font-semibold group-hover:underline">{p.title}</h2>
                {p.excerpt && <p className="line-clamp-3 text-sm text-steel">{p.excerpt}</p>}
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
