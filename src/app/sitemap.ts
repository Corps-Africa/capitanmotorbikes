import type { MetadataRoute } from "next";
import { getAllBikeSlugs, getPublishedPosts } from "@/lib/data";
import { siteUrl } from "@/lib/format";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [bikes, posts] = await Promise.all([getAllBikeSlugs(), getPublishedPosts()]);
  const pages = ["", "/motorbikes", "/sell-swap", "/about", "/news", "/contact"].map((p) => ({
    url: `${base}${p}`,
  }));
  return [
    ...pages,
    ...bikes.map((b) => ({ url: `${base}/motorbikes/${b.slug}`, lastModified: b.updatedAt })),
    ...posts.map((p) => ({ url: `${base}/news/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
