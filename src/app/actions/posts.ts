"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { isEmptyHtml, sanitizePostHtml } from "@/lib/sanitize";
import { postSchema } from "@/lib/validation";

export type PostFormState = {
  errors?: Partial<Record<"title" | "content" | "form", string>>;
};

function readPostForm(formData: FormData) {
  const parsed = postSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    content: String(formData.get("content") ?? ""),
  });
  if (!parsed.success) {
    const errors: PostFormState["errors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as "title" | "content";
      errors[key] ??= issue.message;
    }
    return { errors } as const;
  }
  const content = sanitizePostHtml(parsed.data.content);
  if (isEmptyHtml(content)) return { errors: { content: "본문을 입력하세요." } } as const;
  return { data: { title: parsed.data.title, content } } as const;
}

/** 작성자 본인인지 서버에서 확인합니다. */
async function getOwnedPost(id: number) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/posts/${id}`);
  const [post] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  if (!post) return { error: "글을 찾을 수 없습니다." } as const;
  if (post.authorId !== user.id) return { error: "본인이 쓴 글만 수정하거나 삭제할 수 있습니다." } as const;
  return { post } as const;
}

export async function createPost(_prev: PostFormState, formData: FormData): Promise<PostFormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/posts/new");

  const result = readPostForm(formData);
  if ("errors" in result) return { errors: result.errors };

  const [created] = await db
    .insert(posts)
    .values({ ...result.data, authorId: user.id })
    .returning({ id: posts.id });

  revalidatePath("/posts");
  redirect(`/posts/${created.id}`);
}

export async function updatePost(
  id: number,
  _prev: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const owned = await getOwnedPost(id);
  if ("error" in owned) return { errors: { form: owned.error } };

  const result = readPostForm(formData);
  if ("errors" in result) return { errors: result.errors };

  await db
    .update(posts)
    .set({ ...result.data, updatedAt: new Date() })
    .where(eq(posts.id, id));

  revalidatePath("/posts");
  revalidatePath(`/posts/${id}`);
  redirect(`/posts/${id}`);
}

export async function deletePost(id: number): Promise<{ error?: string }> {
  const owned = await getOwnedPost(id);
  if ("error" in owned) return { error: owned.error };

  await db.delete(posts).where(eq(posts.id, id));
  revalidatePath("/posts");
  redirect("/posts?deleted=1");
}
