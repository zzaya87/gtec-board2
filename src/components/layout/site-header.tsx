import Link from "next/link";
import { LogOut, UserRound } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { logout } from "@/app/actions/auth";
import { NavLink } from "./nav-link";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="border-b border-line-2 bg-background">
      {/* 상단 유틸 메뉴 */}
      <div className="border-b border-line-3">
        <div className="mx-auto flex h-10 max-w-[1200px] items-center justify-end gap-4 px-5 text-caption text-ink-3">
          {user ? (
            <>
              <span className="inline-flex items-center gap-1.5 text-ink-2">
                <UserRound className="size-3.5" aria-hidden />
                <b className="font-medium text-ink">{user.name}</b>님 ({user.username})
              </span>
              <form action={logout}>
                <button className="inline-flex items-center gap-1 hover:text-ink" type="submit">
                  <LogOut className="size-3.5" aria-hidden />
                  로그아웃
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-ink">로그인</Link>
              <span className="h-3 w-px bg-line-2" aria-hidden />
              <Link href="/signup" className="hover:text-ink">회원가입</Link>
            </>
          )}
        </div>
      </div>

      <div className="mx-auto flex h-[76px] max-w-[1200px] items-center justify-between px-5">
        <Link href="/posts" className="flex items-center gap-3" aria-label="디자인공학과 게시판 홈">
          <Mark />
          <span className="leading-tight">
            <span className="block font-[Roboto] text-[13px] font-bold tracking-[1px] text-brand-dark">GTEC</span>
            <span className="block text-[20px] font-bold tracking-[-1px] text-ink-title">디자인공학과 게시판</span>
          </span>
        </Link>
        <nav aria-label="주 메뉴" className="flex h-full items-stretch gap-2">
          <NavLink href="/posts" exact={false} exclude="/posts/new">게시판</NavLink>
          <NavLink href="/posts/new">글쓰기</NavLink>
        </nav>
      </div>
    </header>
  );
}

/** 입체 G 심볼을 연상시키는 단순한 그린 블록 마크 (공식 로고 아님) */
function Mark() {
  return (
    <span aria-hidden className="grid size-9 grid-cols-2 grid-rows-2">
      <span className="bg-[#3a9729]" />
      <span className="bg-[#6db327]" />
      <span className="bg-[#90c31f]" />
      <span className="bg-[#c5d700]" />
    </span>
  );
}
