import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { createPost } from "@/app/actions/posts";
import { PageHeading } from "@/components/layout/page-heading";
import { PostForm } from "@/components/board/post-form";

export const metadata: Metadata = { title: "글쓰기" };

export default async function NewPostPage() {
  await requireUser("/posts/new");

  return (
    <>
      <PageHeading eyebrow="Notice Board" title="글쓰기" />
      <div className="mx-auto max-w-[1200px] px-5 pt-10">
        <PostForm action={createPost} submitLabel="등록" cancelHref="/posts" />
      </div>
    </>
  );
}
