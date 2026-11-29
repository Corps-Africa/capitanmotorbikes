import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { adminListPosts } from "@/lib/admin-data";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "News posts" };

export default async function PostsPage() {
  const list = await adminListPosts();
  return (
    <>
      <PageHeader title="News posts">
        <Link href="/admin/posts/new" className="btn-dark">
          <Plus className="size-4" /> New post
        </Link>
      </PageHeader>
      {list.length === 0 ? (
        <p className="border border-line bg-white p-10 text-center text-steel">
          No posts yet. Share new arrivals, offers or tips with your customers.
        </p>
      ) : (
        <ul className="divide-y divide-line border border-line bg-white">
          {list.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <Link href={`/admin/posts/${p.id}`} className="font-semibold hover:underline">
                  {p.title}
                </Link>
                <p className="text-xs text-steel">
                  {p.published ? `Published ${formatDate(p.publishedAt)}` : "Draft"} · Updated {formatDate(p.updatedAt)}
                </p>
              </div>
              <div className="flex gap-3 text-sm">
                {p.published && (
                  <Link href={`/news/${p.slug}`} target="_blank" className="text-steel hover:underline">
                    View
                  </Link>
                )}
                <Link href={`/admin/posts/${p.id}`} className="font-semibold hover:underline">
                  Edit
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
