import "dotenv/config";
import { defineConfig } from "drizzle-kit";

// 테이블은 supabase/migrations 의 SQL 로 만듭니다. 이 설정은 `npm run db:studio` 로 데이터를 볼 때 씁니다.
export default defineConfig({
  schema: "./src/db/schema.ts",
  dialect: "postgresql",
  schemaFilter: ["board"],
  dbCredentials: { url: process.env.DATABASE_URL! },
});
