// 처음 한 번 실행: .env 파일이 없으면 만들고, 세션 비밀 키를 무작위로 채웁니다.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const envPath = ".env";
let env = existsSync(envPath) ? readFileSync(envPath, "utf8") : readFileSync(".env.example", "utf8");

if (!/^SESSION_SECRET="?.{32,}"?$/m.test(env)) {
  const secret = randomBytes(32).toString("hex");
  env = /^SESSION_SECRET=.*$/m.test(env)
    ? env.replace(/^SESSION_SECRET=.*$/m, `SESSION_SECRET="${secret}"`)
    : `${env.trimEnd()}\nSESSION_SECRET="${secret}"\n`;
}

writeFileSync(envPath, env);
console.log(".env 준비 완료");
if (!/^DATABASE_URL="?postgres/m.test(env)) {
  console.log("DATABASE_URL 에 Supabase 접속 주소를 넣어 주세요. (README 참고)");
}
