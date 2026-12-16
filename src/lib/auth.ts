import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { readSession } from "./session";

export type CurrentUser = { id: number; username: string; name: string };

/** 현재 로그인한 사용자 (없으면 null). 한 요청 안에서는 한 번만 조회합니다. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await readSession();
  if (!session) return null;
  const user = await db
    .select({ id: users.id, username: users.username, name: users.name })
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1)
    .then((r) => r[0]);
  return user ?? null;
});

/** 로그인이 필요한 페이지에서 사용. 비로그인이면 로그인 화면으로 보냅니다. */
export async function requireUser(next?: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  return user;
}

/** 로그인 후 돌아갈 주소는 사이트 안의 경로만 허용합니다. */
export function safeNext(next: unknown): string {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//")
    ? next
    : "/posts";
}
