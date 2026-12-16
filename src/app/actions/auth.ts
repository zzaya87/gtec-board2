"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, deleteSession } from "@/lib/session";
import { safeNext } from "@/lib/auth";
import { signupSchema, usernameSchema } from "@/lib/validation";

const BCRYPT_ROUNDS = 10;

export type UsernameCheck = { ok: boolean; message: string };

/** [중복확인] 버튼: 형식과 DB 중복을 확인합니다. */
export async function checkUsername(raw: string): Promise<UsernameCheck> {
  const parsed = usernameSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };

  const exists = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, parsed.data))
    .limit(1)
    .then((r) => r[0]);

  return exists
    ? { ok: false, message: "이미 사용 중인 아이디입니다." }
    : { ok: true, message: "사용할 수 있는 아이디입니다." };
}

export type SignupState = {
  errors?: Partial<Record<"username" | "name" | "password" | "passwordConfirm" | "form", string>>;
  values?: { username: string; name: string };
};

export async function signup(_prev: SignupState, formData: FormData): Promise<SignupState> {
  const input = {
    username: String(formData.get("username") ?? ""),
    name: String(formData.get("name") ?? ""),
    password: String(formData.get("password") ?? ""),
    passwordConfirm: String(formData.get("passwordConfirm") ?? ""),
  };
  const values = { username: input.username, name: input.name };

  // 화면에서 확인했더라도 서버에서 모든 규칙을 다시 검증합니다.
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    const errors: SignupState["errors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof NonNullable<SignupState["errors"]>;
      errors[key] ??= issue.message;
    }
    return { errors, values };
  }

  const dup = await checkUsername(parsed.data.username);
  if (!dup.ok) return { errors: { username: dup.message }, values };

  // 비밀번호는 bcrypt 단방향 해시로만 저장합니다.
  const passwordHash = await bcrypt.hash(parsed.data.password, BCRYPT_ROUNDS);

  let userId: number;
  try {
    const [created] = await db
      .insert(users)
      .values({ username: parsed.data.username, name: parsed.data.name, passwordHash })
      .returning({ id: users.id });
    userId = created.id;
  } catch {
    // 동시에 같은 아이디로 가입한 경우 (UNIQUE 제약)
    return { errors: { username: "이미 사용 중인 아이디입니다." }, values };
  }

  await createSession(userId);
  redirect("/posts?welcome=1");
}

export type LoginState = { error?: string; username?: string };

// 존재하지 않는 아이디도 같은 시간만큼 비교해 아이디 존재 여부가 드러나지 않게 합니다.
const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", BCRYPT_ROUNDS);

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  if (!username || !password) return { error: "아이디와 비밀번호를 입력하세요.", username };

  const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !valid) return { error: "아이디 또는 비밀번호가 올바르지 않습니다.", username };

  await createSession(user.id);
  redirect(next);
}

export async function logout() {
  await deleteSession();
  redirect("/posts");
}
