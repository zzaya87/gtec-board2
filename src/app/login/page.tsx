import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, safeNext } from "@/lib/auth";
import { PageHeading } from "@/components/layout/page-heading";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "로그인" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const next = safeNext((await searchParams).next);
  if (await getCurrentUser()) redirect(next);

  return (
    <>
      <PageHeading eyebrow="Login" title="로그인" />
      <div className="mx-auto max-w-[460px] px-5 pt-12">
        <LoginForm next={next} />
        <p className="mt-8 text-center text-body-sm text-ink-2">
          아직 회원이 아닌가요?{" "}
          <Link href="/signup" className="font-medium text-ink underline underline-offset-4">회원가입</Link>
        </p>
      </div>
    </>
  );
}
