import "server-only";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { posts, users } from "@/db/schema";

export const PAGE_SIZE = 10;

export async function listPosts({ page, q }: { page: number; q: string }) {
  // % 와 _ 를 글자 그대로 검색하도록 이스케이프
  const pattern = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const where = q ? sql`${posts.title} ILIKE ${pattern} ESCAPE '\\'` : undefined;

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(posts)
    .where(where);

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), totalPages);

  const rows = await db
    .select({
      id: posts.id,
      title: posts.title,
      views: posts.views,
      createdAt: posts.createdAt,
      authorName: users.name,
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(where)
    .orderBy(desc(posts.createdAt), desc(posts.id))
    .limit(PAGE_SIZE)
    .offset((current - 1) * PAGE_SIZE);

  return { rows, count, totalPages, page: current };
}

export async function getPost(id: number) {
  return db
    .select({
      id: posts.id,
      title: posts.title,
      content: posts.content,
      views: posts.views,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
      authorId: posts.authorId,
      authorName: users.name,
      authorUsername: users.username,
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(eq(posts.id, id))
    .limit(1)
    .then((r) => r[0]);
}

export async function increaseViews(id: number) {
  await db.update(posts).set({ views: sql`${posts.views} + 1` }).where(eq(posts.id, id));
}
