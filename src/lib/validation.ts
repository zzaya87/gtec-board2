import { z } from "zod";

export const USERNAME_RULE = "영문 소문자로 시작하는 영문 소문자·숫자 4~20자";
export const PASSWORD_RULE = "8~64자, 영문과 숫자를 모두 포함";

export const usernameSchema = z
  .string()
  .trim()
  .regex(/^[a-z][a-z0-9]{3,19}$/, `아이디는 ${USERNAME_RULE}로 입력하세요.`);

export const passwordSchema = z
  .string()
  .min(8, "비밀번호는 8자 이상이어야 합니다.")
  .max(64, "비밀번호는 64자 이하여야 합니다.")
  .regex(/[A-Za-z]/, "비밀번호에 영문을 포함하세요.")
  .regex(/[0-9]/, "비밀번호에 숫자를 포함하세요.");

export const signupSchema = z
  .object({
    username: usernameSchema,
    name: z.string().trim().min(2, "이름은 2자 이상 입력하세요.").max(20, "이름은 20자 이하로 입력하세요."),
    password: passwordSchema,
    passwordConfirm: z.string(),
  })
  .refine((v) => v.password === v.passwordConfirm, {
    path: ["passwordConfirm"],
    message: "비밀번호가 일치하지 않습니다.",
  });

export const postSchema = z.object({
  title: z.string().trim().min(1, "제목을 입력하세요.").max(100, "제목은 100자 이하로 입력하세요."),
  content: z.string().max(200_000, "본문이 너무 깁니다."),
});

/** 비밀번호 규칙을 항목별로 확인 (화면 안내용) */
export function passwordChecks(pw: string) {
  return {
    length: pw.length >= 8 && pw.length <= 64,
    letter: /[A-Za-z]/.test(pw),
    number: /[0-9]/.test(pw),
  };
}
