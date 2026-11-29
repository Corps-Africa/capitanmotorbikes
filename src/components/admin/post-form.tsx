"use client";

import Link from "next/link";
import { useActionState } from "react";
import { savePost, type ActionState } from "@/app/actions/admin";
import type { Post } from "@/db/schema";
import { SubmitButton } from "./buttons";
import { FormMessage } from "./form-message";
import { ImageUploader } from "./image-uploader";

export function PostForm({ post }: { post?: Post }) {
  const [state, formAction] = useActionState<ActionState, FormData>(savePost, null);
  return (
    <form action={formAction} className="flex max-w-3xl flex-col gap-5 border border-line bg-white p-5 sm:p-6">
      {post && <input type="hidden" name="id" value={post.id} />}
      <label className="field">
        Title *
        <input name="title" required defaultValue={post?.title} className="input" />
      </label>
      <ImageUploader name="coverUrl" folder="posts" initial={post?.coverUrl ? [post.coverUrl] : []} single label="Cover photo" />
      <label className="field">
        Short summary (shown on cards)
        <textarea name="excerpt" rows={2} defaultValue={post?.excerpt} className="input py-2.5" />
      </label>
      <label className="field">
        Post
        <textarea
          name="body"
          rows={14}
          defaultValue={post?.body}
          placeholder="Leave an empty line between paragraphs."
          className="input py-2.5 leading-relaxed"
        />
      </label>
      <label className="flex min-h-8 items-center gap-2.5 text-sm">
        <input type="checkbox" name="published" defaultChecked={post?.published ?? true} className="size-[18px]" />
        Published (visible on the website)
      </label>
      <FormMessage state={state} />
      <div className="flex gap-2.5">
        <SubmitButton>Save post</SubmitButton>
        <Link href="/admin/posts" className="btn-outline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
