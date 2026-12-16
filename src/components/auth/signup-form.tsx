"use client";

import { useActionState, useState, useTransition } from "react";
import { Check, X } from "lucide-react";
import { checkUsername, signup, type SignupState, type UsernameCheck } from "@/app/actions/auth";
import { passwordChecks, USERNAME_RULE } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function SignupForm() {
  const [state, formAction, pending] = useActionState<SignupState, FormData>(signup, {});

  const [username, setUsername] = useState(state.values?.username ?? "");
  const [name, setName] = useState(state.values?.name ?? "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  // 중복확인 결과는 "확인한 그 아이디"에 대해서만 유효합니다.
  const [check, setCheck] = useState<(UsernameCheck & { value: string }) | null>(null);
  const [checking, startCheck] = useTransition();

  const checkedOk = check?.ok === true && check.value === username;
  const pw = passwordChecks(password);
  const pwOk = pw.length && pw.letter && pw.number;
  const matchOk = confirm.length > 0 && password === confirm;
  const nameOk = name.trim().length >= 2 && name.trim().length <= 20;
  const canSubmit = checkedOk && pwOk && matchOk && nameOk && !pending;

  const usernameError =
    check && check.value === username && !check.ok ? check.message : state.errors?.username;

  return (
    <form action={formAction} className="grid gap-7 border-t-2 border-ink pt-8" noValidate>
      {/* 아이디 + 중복확인 */}
      <div className="grid gap-2">
        <Label htmlFor="username">아이디</Label>
        <div className="flex gap-2">
          <Input
            id="username"
            name="username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))}
            maxLength={20}
            placeholder="예: gtec2026"
            aria-invalid={!!usernameError}
            aria-describedby="username-help"
          />
          <Button
            type="button"
            variant="outline"
            className="w-28 shrink-0"
            disabled={!username || checking || checkedOk}
            onClick={() =>
              startCheck(async () => {
                const value = username;
                const res = await checkUsername(value);
                setCheck({ ...res, value });
              })
            }
          >
            {checking ? "확인 중…" : checkedOk ? "확인 완료" : "중복확인"}
          </Button>
        </div>
        <p id="username-help" aria-live="polite" className={cn("text-[14px]", usernameError ? "text-destructive" : checkedOk ? "text-[#2f7a28]" : "text-ink-3")}>
          {usernameError ?? (checkedOk ? check!.message : `${USERNAME_RULE}. 입력 후 중복확인을 눌러 주세요.`)}
        </p>
      </div>

      {/* 이름 */}
      <div className="grid gap-2">
        <Label htmlFor="name">이름</Label>
        <Input
          id="name"
          name="name"
          autoComplete="nickname"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={20}
          placeholder="게시판에 표시될 이름"
          aria-invalid={!!state.errors?.name}
        />
        {state.errors?.name && <p className="text-[14px] text-destructive">{state.errors.name}</p>}
      </div>

      {/* 비밀번호 */}
      <div className="grid gap-2">
        <Label htmlFor="password">비밀번호</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          maxLength={64}
          aria-invalid={!!state.errors?.password}
          aria-describedby="password-rules"
        />
        <ul id="password-rules" className="flex flex-wrap gap-x-4 gap-y-1 text-[14px]">
          <Rule ok={pw.length} touched={!!password}>8~64자</Rule>
          <Rule ok={pw.letter} touched={!!password}>영문 포함</Rule>
          <Rule ok={pw.number} touched={!!password}>숫자 포함</Rule>
        </ul>
        {state.errors?.password && <p className="text-[14px] text-destructive">{state.errors.password}</p>}
      </div>

      {/* 비밀번호 확인 */}
      <div className="grid gap-2">
        <Label htmlFor="passwordConfirm">비밀번호 확인</Label>
        <Input
          id="passwordConfirm"
          name="passwordConfirm"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          maxLength={64}
          aria-invalid={confirm.length > 0 && !matchOk}
          aria-describedby="confirm-help"
        />
        <p id="confirm-help" aria-live="polite" className={cn("text-[14px]", !confirm ? "text-ink-3" : matchOk ? "text-[#2f7a28]" : "text-destructive")}>
          {!confirm ? "비밀번호를 한 번 더 입력하세요." : matchOk ? "비밀번호가 일치합니다." : "비밀번호가 일치하지 않습니다."}
        </p>
      </div>

      {state.errors?.form && <p role="alert" className="text-body-sm text-destructive">{state.errors.form}</p>}

      <Button type="submit" size="lg" className="w-full" disabled={!canSubmit}>
        {pending ? "가입 처리 중…" : "가입하기"}
      </Button>
      {!canSubmit && !pending && (
        <p className="-mt-4 text-center text-[14px] text-ink-3">
          아이디 중복확인, 비밀번호 규칙, 비밀번호 확인을 모두 통과하면 가입할 수 있습니다.
        </p>
      )}
    </form>
  );
}

function Rule({ ok, touched, children }: { ok: boolean; touched: boolean; children: React.ReactNode }) {
  return (
    <li className={cn("inline-flex items-center gap-1", !touched ? "text-ink-3" : ok ? "text-[#2f7a28]" : "text-destructive")}>
      {touched && !ok ? <X className="size-3.5" aria-hidden /> : <Check className="size-3.5" aria-hidden />}
      {children}
      <span className="sr-only">{touched ? (ok ? " 충족" : " 미충족") : ""}</span>
    </li>
  );
}
