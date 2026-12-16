import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, PenLine, Search } from "lucide-react";
import { listPosts, PAGE_SIZE } from "@/lib/posts";
import { formatDate } from "@/lib/utils";
import { PageHeading } from "@/components/layout/page-heading";
import { Pagination } from "@/components/board/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const metadata: Metadata = { title: "게시판" };

export default async function PostsPage({ searchParams }: PageProps<"/posts">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 50) : "";
  const pageNum = Number(typeof sp.page === "string" ? sp.page : 1) || 1;
  const { rows, count, totalPages, page } = await listPosts({ page: pageNum, q });

  const notice =
    sp.welcome === "1" ? "회원가입이 완료되었습니다. 바로 글을 쓸 수 있습니다." :
    sp.deleted === "1" ? "글을 삭제했습니다." : null;

  return (
    <>
      <PageHeading eyebrow="Notice Board" title="게시판" />

      <div className="mx-auto max-w-[1200px] px-5 pt-10">
        {notice && (
          <p role="status" className="mb-6 flex items-center gap-2 border-l-[3px] border-brand bg-surface-cool px-4 py-3 text-body-sm text-ink">
            <CheckCircle2 className="size-4 text-brand-dark" aria-hidden />
            {notice}
          </p>
        )}

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-body-sm text-ink-2">
            {q ? <>‘<b className="font-medium text-ink">{q}</b>’ 검색 결과 </> : "전체 "}
            <b className="font-medium text-ink">{count}</b>건
            <span className="text-ink-3"> · {page}/{totalPages} 페이지</span>
          </p>
          <form action="/posts" role="search" className="flex w-full sm:w-auto">
            <label htmlFor="q" className="sr-only">제목 검색</label>
            <Input id="q" name="q" defaultValue={q} placeholder="제목으로 검색" className="flex-1 sm:w-64 sm:flex-none" />
            <Button type="submit" aria-label="검색" className="w-11 px-0"><Search className="size-[18px]" /></Button>
          </form>
        </div>

        <table className="w-full table-fixed border-t-2 border-ink text-body-sm">
          <caption className="sr-only">게시글 목록</caption>
          <colgroup>
            <col className="hidden w-20 sm:table-column" />
            <col />
            <col className="w-28 sm:w-32" />
            <col className="hidden w-28 sm:table-column" />
            <col className="hidden w-20 sm:table-column" />
          </colgroup>
          <thead>
            <tr className="border-b border-line bg-surface-alt text-ink">
              <th scope="col" className="hidden py-3.5 font-medium sm:table-cell">번호</th>
              <th scope="col" className="py-3.5 font-medium">제목</th>
              <th scope="col" className="py-3.5 font-medium">작성자</th>
              <th scope="col" className="hidden py-3.5 font-medium sm:table-cell">작성일</th>
              <th scope="col" className="hidden py-3.5 font-medium sm:table-cell">조회</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr className="border-b border-line">
                <td colSpan={5} className="py-20 text-center text-ink-3">
                  {q ? "검색 결과가 없습니다." : "등록된 글이 없습니다."}
                </td>
              </tr>
            ) : (
              rows.map((post, i) => (
                <tr key={post.id} className="border-b border-line transition-colors hover:bg-surface-alt">
                  <td className="hidden py-4 text-center text-ink-3 sm:table-cell">
                    {count - (page - 1) * PAGE_SIZE - i}
                  </td>
                  <td className="py-4 pr-4 pl-3 sm:pl-6">
                    <Link href={`/posts/${post.id}`} className="block truncate text-[16px] text-ink hover:text-brand-dark hover:underline hover:underline-offset-4">
                      {post.title}
                    </Link>
                    <span className="mt-1 block text-caption text-ink-3 sm:hidden">
                      {formatDate(post.createdAt)} · 조회 {post.views}
                    </span>
                  </td>
                  <td className="truncate py-4 text-center text-ink-2">{post.authorName}</td>
                  <td className="hidden py-4 text-center font-[Roboto] text-ink-3 sm:table-cell">{formatDate(post.createdAt)}</td>
                  <td className="hidden py-4 text-center font-[Roboto] text-ink-3 sm:table-cell">{post.views}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="relative mt-8 flex flex-col items-center gap-6 sm:block">
          <Pagination page={page} totalPages={totalPages} q={q} />
          <Button asChild className="sm:absolute sm:top-0 sm:right-0">
            <Link href="/posts/new"><PenLine /> 글쓰기</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
