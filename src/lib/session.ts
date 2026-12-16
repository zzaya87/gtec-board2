import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

const COOKIE_NAME = "board_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7일

function getKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRET 이 없거나 너무 짧습니다. 터미널에서 npm run setup 을 먼저 실행하세요.",
    );
  }
  return new TextEncoder().encode(secret);
}

type SessionPayload = { userId: number };

/** 로그인 성공 시 서명된 세션 쿠키를 발급합니다. */
export async function createSession(userId: number) {
  const token = await new SignJWT({ userId } satisfies SessionPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(getKey());

  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true, // 자바스크립트에서 읽을 수 없음
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

/** 쿠키의 서명과 만료를 확인하고 userId 를 돌려줍니다. 위조·만료면 null. */
export async function readSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getKey(), { algorithms: ["HS256"] });
    return typeof payload.userId === "number" ? { userId: payload.userId } : null;
  } catch {
    return null;
  }
}

export async function deleteSession() {
  (await cookies()).delete(COOKIE_NAME);
}
