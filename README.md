# 디자인공학과 게시판

Next.js 게시판입니다. 회원가입·로그인, 글 목록/보기/쓰기/수정/삭제(CRUD), 리치 텍스트 편집기를 갖추고 있고, 화면은 GTEC 디자인 시스템과 shadcn/ui 구조를 따릅니다.

- 코드: GitHub `zzaya87/gtec-board2`
- 배포: Vercel (GitHub `main` 브랜치에 올리면 자동 배포)
- 데이터베이스: Supabase PostgreSQL, `board` 스키마 (`board.users`, `board.posts`)

## 환경 변수

| 이름 | 내용 |
|---|---|
| `DATABASE_URL` | Supabase 트랜잭션 풀러(6543 포트) 접속 주소. 게시판 전용 계정 `board_app` 으로 접속 |
| `SESSION_SECRET` | 로그인 쿠키 서명용 비밀 키 (32자 이상) |

로컬에서는 `.env` 파일에, Vercel 에서는 Project Settings → Environment Variables 에 넣습니다. `.env` 는 깃에 올라가지 않습니다.

## 로컬에서 실행 (Windows)

필요한 것: **Node.js 20 이상**

```bash
npm install      # 패키지 설치 (처음 한 번)
npm run setup    # .env 가 없으면 만들고 세션 키를 채움 (DATABASE_URL 은 직접 입력)
npm run dev      # http://localhost:3001
```

로컬에서 실행해도 Supabase 의 같은 데이터베이스를 씁니다. 로컬에서 쓴 글은 배포된 사이트에도 보입니다.

| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버 실행, 포트 3001. 포트를 바꾸려면 package.json 의 `-p 3001` 숫자를 고칩니다 |
| `npm run db:studio` | 브라우저에서 DB 내용을 표로 보기 |
| `npm run build` | 배포용 빌드 확인 |

## 데이터베이스 구조

테이블 정의는 `supabase/migrations/20261216000000_board_schema.sql` 에 있습니다.

- 다른 프로젝트의 `public` 테이블과 섞이지 않도록 `board` 스키마를 따로 씁니다.
- Supabase 공개 API 역할(`anon`, `authenticated`)은 이 스키마에 접근할 수 없습니다.
- 앱은 `board` 스키마만 읽고 쓸 수 있는 전용 계정 `board_app` 으로 접속합니다.
- 비밀번호는 bcrypt 해시(60자)만 저장되도록 DB 제약 조건으로도 막아 두었습니다.

## 기술 구성

| 영역 | 사용한 것 |
|---|---|
| 프레임워크 | Next.js 16 (App Router, Server Actions), React 19, TypeScript |
| 데이터베이스 | Supabase PostgreSQL + Drizzle ORM (postgres.js 드라이버) |
| 배포 | Vercel, 함수 리전 싱가포르(sin1) — Supabase 와 같은 리전 |
| 비밀번호 | bcryptjs 단방향 해시 (cost 10). 평문은 저장하지 않음 |
| 로그인 유지 | 서명된 JWT(jose, HS256)를 httpOnly 쿠키에 7일 보관 |
| 입력 검증 | zod (화면과 서버 양쪽) |
| 에디터 | Tiptap 3 |
| 본문 보안 | sanitize-html 로 저장 전에 HTML 정제 (XSS 차단) |
| UI | Tailwind CSS 4 + shadcn/ui 방식 컴포넌트 (`src/components/ui`) + GTEC 토큰 |

## 기능

**회원가입** (`/signup`)
- 아이디: 영문 소문자로 시작하는 영문 소문자·숫자 4~20자, [중복확인] 버튼으로 DB 중복 검사
- 비밀번호: 8~64자, 영문과 숫자 포함. 규칙 충족 여부가 실시간으로 표시됨
- 비밀번호 확인 칸이 일치해야 함
- 위 조건을 모두 통과해야 [가입하기] 버튼이 켜지고, 서버에서도 같은 규칙으로 다시 검사
- 가입하면 바로 로그인됨

**로그인** (`/login`): 아이디나 비밀번호가 틀리면 어느 쪽이 틀렸는지 알려 주지 않음 (보안)

**게시판**
- 목록 `/posts`: 10개씩 페이지 나눔, 제목 검색
- 보기 `/posts/[id]`: 조회수 증가
- 쓰기 `/posts/new`: 로그인한 사람만
- 수정 `/posts/[id]/edit`, 삭제: 작성자 본인만 (서버에서도 확인)

**에디터 툴바**: 본문/제목2/제목3, 굵게·기울임·밑줄·취소선, 글자색·형광펜, 정렬, 글머리·번호 목록, 인용, 코드 블록, 구분선, 링크, 이미지(주소), 표(행·열 추가/삭제), 실행 취소/다시 실행

## 폴더 구조

```
src/
  app/
    actions/auth.ts      회원가입·중복확인·로그인·로그아웃 (서버)
    actions/posts.ts     글 등록·수정·삭제 (서버, 권한 검사)
    posts/               목록, 상세, 글쓰기, 수정 페이지
    signup/  login/      회원가입, 로그인 페이지
    globals.css          GTEC 토큰 → shadcn 테마 변수, 본문 스타일
  components/
    ui/                  Button, Input, Label, AlertDialog (shadcn 방식)
    editor/              Tiptap 리치 텍스트 에디터
    auth/  board/        회원가입·로그인 폼, 글쓰기 폼, 페이지네이션, 삭제 버튼
    layout/              헤더, 푸터, 페이지 제목
  db/schema.ts           board.users, board.posts 테이블 정의
  db/index.ts            Supabase 연결 (처음 쓸 때 연결)
  lib/
    session.ts           세션 쿠키 발급·확인
    auth.ts              현재 사용자 조회
    validation.ts        아이디·비밀번호·글 검증 규칙
    sanitize.ts          본문 HTML 정제
scripts/
  setup.mjs              .env 생성 (세션 비밀 키 자동 생성)
supabase/migrations/     데이터베이스 테이블 정의 SQL
```

## 디자인 (GTEC)

- 모서리 0, 그림자 없음, 활성 표시는 녹색 밑줄 (메뉴 3px, 페이지네이션 2px)
- 브랜드 그린 `#69b848` 은 선·면에, 작은 글자는 `ink(#222)` 계열 (대비 기준)
- 글꼴 Roboto + Noto Sans KR (Google Fonts, 인터넷 연결 시 적용)
- shadcn/ui 컴포넌트를 더 추가하고 싶으면 `npx shadcn@latest add dialog` 처럼 추가하면 같은 테마가 적용됩니다.

## 참고

- `SESSION_SECRET` 을 바꾸면 모든 사용자가 로그아웃됩니다.
- `.env` 에는 DB 비밀번호가 들어 있으니 다른 사람과 공유하거나 깃에 올리지 마세요.
