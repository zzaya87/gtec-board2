import "server-only";
import postgres from "postgres";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

type Db = PostgresJsDatabase<typeof schema>;

// 개발 서버가 코드를 다시 불러와도 연결 풀을 하나만 유지합니다.
const globalForDb = globalThis as unknown as { boardDb?: Db };

/** 처음 DB 를 쓰는 순간에 연결을 만듭니다. (빌드할 때는 DB 접속 주소가 없어도 됩니다.) */
function getDb(): Db {
  if (globalForDb.boardDb) return globalForDb.boardDb;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL 이 없습니다. 로컬에서는 .env 파일에, Vercel 에서는 프로젝트 환경 변수에 Supabase 접속 주소를 넣어 주세요.",
    );
  }

  const client = postgres(url, {
    // Supabase 트랜잭션 풀러(6543 포트)는 prepared statement 를 지원하지 않습니다.
    prepare: false,
    // 서버리스(Vercel) 함수 하나가 여는 연결 수를 작게 유지합니다.
    max: Number(process.env.DATABASE_POOL_MAX ?? 3),
    idle_timeout: 20,
  });
  globalForDb.boardDb = drizzle(client, { schema });
  return globalForDb.boardDb;
}

export const db = new Proxy({} as Db, {
  get(_target, prop) {
    const real = getDb();
    const value = Reflect.get(real, prop, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
