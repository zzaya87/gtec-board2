import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-28 text-center">
      <p className="font-[Roboto] text-[42px] font-bold tracking-[-0.5px] text-ink-title">404</p>
      <p className="mt-3 text-body text-ink-2">요청한 글이나 페이지를 찾을 수 없습니다.</p>
      <Button asChild variant="outline" className="mt-8"><Link href="/posts">게시판으로</Link></Button>
    </div>
  );
}
