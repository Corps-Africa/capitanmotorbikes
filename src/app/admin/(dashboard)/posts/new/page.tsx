import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { PostForm } from "@/components/admin/post-form";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "New post" };

export default async function NewPostPage() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/posts" className="text-[13px] text-steel hover:underline">
        ← All posts
      </Link>
      <PageHeader title="New post" />
      <PostForm />
    </>
  );
}
