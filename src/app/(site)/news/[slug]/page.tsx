import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RidingLoader } from "@/components/riding-loader";
import { getPostBySlug } from "@/lib/data";
import { formatDate, paragraphs } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.title,
    description: post.excerpt || undefined,
    openGraph: { images: post.coverUrl ? [{ url: post.coverUrl }] : undefined },
  };
}

export default function PostPage({ params }: Props) {
  return (
    <Suspense fallback={<RidingLoader label="Loading post…" />}>
      <Post params={params} />
    </Suspense>
  );
}

async function Post({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  return (
    <article className="container-x max-w-[820px] py-10">
      <Link href="/news" className="text-sm text-steel hover:underline">
        ← All news
      </Link>
      <p className="mt-6 text-sm text-steel">{formatDate(post.publishedAt)}</p>
      <h1 className="display mt-2 text-4xl leading-tight sm:text-5xl">{post.title}</h1>
      {post.coverUrl && (
        <div className="relative mt-6 aspect-[16/9] overflow-hidden border border-line">
          <Image src={post.coverUrl} alt="" fill priority sizes="820px" className="object-cover" />
        </div>
      )}
      <div className="mt-8 flex flex-col gap-5 text-lg leading-relaxed text-[#333]">
        {paragraphs(post.body).map((p, i) => (
          <p key={i} className="whitespace-pre-line">
            {p}
          </p>
        ))}
      </div>
    </article>
  );
}
