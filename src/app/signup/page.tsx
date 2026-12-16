import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { PageHeading } from "@/components/layout/page-heading";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = { title: "회원가입" };

export default async function SignupPage() {
  if (await getCurrentUser()) redirect("/posts");

  return (
    <>
      <PageHeading eyebrow="Sign Up" title="회원가입" />
      <div className="mx-auto max-w-[560px] px-5 pt-12">
        <SignupForm />
        <p className="mt-8 text-center text-body-sm text-ink-2">
          이미 계정이 있나요?{" "}
          <Link href="/login" className="font-medium text-ink underline underline-offset-4">로그인</Link>
        </p>
      </div>
    </>
  );
}
