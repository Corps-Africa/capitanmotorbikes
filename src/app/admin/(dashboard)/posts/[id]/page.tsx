import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deletePost } from "@/app/actions/admin";
import { ConfirmSubmit } from "@/components/admin/buttons";
import { PageHeader } from "@/components/admin/page-header";
import { PostForm } from "@/components/admin/post-form";
import { adminGetPost } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = Number.isInteger(Number(id)) ? await adminGetPost(Number(id)) : null;
  if (!post) notFound();
  return (
    <>
      <Link href="/admin/posts" className="text-[13px] text-steel hover:underline">
        ← All posts
      </Link>
      <PageHeader title="Edit post" />
      <PostForm post={post} />
      <form action={deletePost.bind(null, post.id)} className="mt-6">
        <ConfirmSubmit message={`Delete “${post.title}”?`}>Delete post</ConfirmSubmit>
      </form>
    </>
  );
}
