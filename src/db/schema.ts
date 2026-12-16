import { index, integer, pgSchema, text, timestamp } from "drizzle-orm/pg-core";

/**
 * 게시판 테이블은 Supabase 의 별도 스키마 "board" 에 둡니다.
 * (public 스키마의 다른 프로젝트 테이블과 섞이지 않고, Supabase Data API 로도 노출되지 않습니다.)
 */
export const board = pgSchema("board");

/** 회원 */
export const users = board.table("users", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  /** 로그인 아이디 (중복 불가) */
  username: text("username").notNull().unique(),
  /** bcrypt 로 암호화한 비밀번호. 평문은 어디에도 저장하지 않습니다. */
  passwordHash: text("password_hash").notNull(),
  /** 게시판에 표시되는 이름 */
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** 게시글 */
export const posts = board.table(
  "posts",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    title: text("title").notNull(),
    /** 리치 텍스트 에디터 HTML (저장 전에 서버에서 정제) */
    content: text("content").notNull(),
    views: integer("views").notNull().default(0),
    authorId: integer("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("posts_created_at_idx").on(t.createdAt),
    index("posts_author_id_idx").on(t.authorId),
  ],
);

export type User = typeof users.$inferSelect;
export type Post = typeof posts.$inferSelect;
