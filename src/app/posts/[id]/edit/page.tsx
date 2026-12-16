import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getPost } from "@/lib/posts";
import { requireUser } from "@/lib/auth";
import { updatePost } from "@/app/actions/posts";
import { PageHeading } from "@/components/layout/page-heading";
import { PostForm } from "@/components/board/post-form";

export const metadata: Metadata = { title: "글 수정" };

export default async function EditPostPage({ params }: PageProps<"/posts/[id]/edit">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();

  const user = await requireUser(`/posts/${id}/edit`);
  const post = await getPost(id);
  if (!post) notFound();
  if (post.authorId !== user.id) redirect(`/posts/${id}`); // 남의 글은 수정 화면에 들어올 수 없음

  return (
    <>
      <PageHeading eyebrow="Notice Board" title="글 수정" />
      <div className="mx-auto max-w-[1200px] px-5 pt-10">
        <PostForm
          action={updatePost.bind(null, id)}
          initial={{ title: post.title, content: post.content }}
          submitLabel="수정 완료"
          cancelHref={`/posts/${id}`}
        />
      </div>
    </>
  );
}
