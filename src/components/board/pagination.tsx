import Link from "next/link";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** GTEC 페이지네이션: 현재 페이지는 2px 녹색 밑줄 */
export function Pagination({ page, totalPages, q }: { page: number; totalPages: number; q: string }) {
  const href = (p: number) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (p > 1) sp.set("page", String(p));
    const s = sp.toString();
    return s ? `/posts?${s}` : "/posts";
  };

  const groupStart = Math.floor((page - 1) / 10) * 10 + 1;
  const groupEnd = Math.min(groupStart + 9, totalPages);
  const pages = Array.from({ length: groupEnd - groupStart + 1 }, (_, i) => groupStart + i);

  const arrow = "inline-flex size-9 items-center justify-center border border-line-2 text-ink-2 hover:border-ink hover:text-ink";
  const off = "pointer-events-none opacity-35";

  return (
    <nav aria-label="페이지" className="flex items-center justify-center gap-1">
      <Link href={href(1)} aria-label="처음 페이지" className={cn(arrow, page === 1 && off)}><ChevronsLeft className="size-4" /></Link>
      <Link href={href(Math.max(1, page - 1))} aria-label="이전 페이지" className={cn(arrow, page === 1 && off)}><ChevronLeft className="size-4" /></Link>
      <ul className="mx-2 flex items-center gap-1">
        {pages.map((p) => (
          <li key={p}>
            <Link
              href={href(p)}
              aria-current={p === page ? "page" : undefined}
              className={cn(
                "relative inline-flex h-9 min-w-9 items-center justify-center px-1 font-[Roboto] text-[15px] text-ink-3 hover:text-ink",
                p === page && "font-bold text-ink after:absolute after:inset-x-2 after:bottom-0.5 after:h-[2px] after:bg-brand",
              )}
            >
              {p}
            </Link>
          </li>
        ))}
      </ul>
      <Link href={href(Math.min(totalPages, page + 1))} aria-label="다음 페이지" className={cn(arrow, page === totalPages && off)}><ChevronRight className="size-4" /></Link>
      <Link href={href(totalPages)} aria-label="마지막 페이지" className={cn(arrow, page === totalPages && off)}><ChevronsRight className="size-4" /></Link>
    </nav>
  );
}
