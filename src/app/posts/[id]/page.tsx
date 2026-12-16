import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { List, Pencil } from "lucide-react";
import { getPost, increaseViews } from "@/lib/posts";
import { getCurrentUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/utils";
import { PageHeading } from "@/components/layout/page-heading";
import { DeletePostButton } from "@/components/board/delete-post-button";
import { Button } from "@/components/ui/button";

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({ params }: PageProps<"/posts/[id]">): Promise<Metadata> {
  const id = parseId((await params).id);
  const post = id ? await getPost(id) : null;
  return { title: post?.title ?? "글 없음" };
}

export default async function PostDetailPage({ params }: PageProps<"/posts/[id]">) {
  const id = parseId((await params).id);
  if (!id) notFound();

  await increaseViews(id);
  const [post, user] = await Promise.all([getPost(id), getCurrentUser()]);
  if (!post) notFound();

  const isOwner = user?.id === post.authorId;
  const edited = post.updatedAt.getTime() - post.createdAt.getTime() > 1000;

  return (
    <>
      <PageHeading eyebrow="Notice Board" title="게시판" />

      <article className="mx-auto max-w-[1200px] px-5 pt-10">
        <header className="border-t-2 border-ink border-b border-b-line px-1 py-6 sm:px-6">
          <h2 className="text-[24px] leading-snug font-bold tracking-[-1px] text-ink-title">{post.title}</h2>
          <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-body-sm text-ink-3">
            <div className="flex gap-1.5"><dt>작성자</dt><dd className="text-ink-2">{post.authorName}</dd></div>
            <span className="h-3 w-px bg-line-2" aria-hidden />
            <div className="flex gap-1.5"><dt>작성일</dt><dd className="font-[Roboto]">{formatDateTime(post.createdAt)}</dd></div>
            {edited && (
              <>
                <span className="h-3 w-px bg-line-2" aria-hidden />
                <div className="flex gap-1.5"><dt>수정일</dt><dd className="font-[Roboto]">{formatDateTime(post.updatedAt)}</dd></div>
              </>
            )}
            <span className="h-3 w-px bg-line-2" aria-hidden />
            <div className="flex gap-1.5"><dt>조회</dt><dd className="font-[Roboto]">{post.views}</dd></div>
          </dl>
        </header>

        {/* 저장할 때 서버에서 정제(sanitize)한 HTML 만 출력합니다. */}
        <div
          className="rich-content min-h-[240px] border-b border-line px-1 py-10 sm:px-6"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="outline">
            <Link href="/posts"><List /> 목록</Link>
          </Button>
          {isOwner && (
            <div className="flex gap-2">
              <Button asChild variant="secondary">
                <Link href={`/posts/${post.id}/edit`}><Pencil /> 수정</Link>
              </Button>
              <DeletePostButton id={post.id} />
            </div>
          )}
        </div>
      </article>
    </>
  );
}
