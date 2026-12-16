"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/** GNB 링크: 활성 상태는 3px 녹색 밑줄 */
export function NavLink({
  href, exact = true, exclude, children,
}: { href: string; exact?: boolean; exclude?: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active =
    (exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)) &&
    pathname !== exclude;

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex items-center px-4 text-[17px] font-bold tracking-[-0.5px] text-ink transition-colors hover:text-brand-dark",
        active && "after:absolute after:inset-x-4 after:bottom-0 after:h-[3px] after:bg-brand",
      )}
    >
      {children}
    </Link>
  );
}
