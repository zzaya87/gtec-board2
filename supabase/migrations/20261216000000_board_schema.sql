-- 게시판 스키마: 다른 프로젝트의 public 테이블과 분리합니다.
create schema if not exists board;

create table board.users (
  id integer generated always as identity primary key,
  username text not null unique,
  password_hash text not null,           -- bcrypt 해시만 저장
  name text not null,
  created_at timestamptz not null default now(),
  constraint users_username_format check (username ~ '^[a-z][a-z0-9]{3,19}$'),
  constraint users_hash_format check (password_hash like '$2%' and length(password_hash) = 60)
);

create table board.posts (
  id integer generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 100),
  content text not null,
  views integer not null default 0,
  author_id integer not null references board.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index posts_created_at_idx on board.posts (created_at);
create index posts_author_id_idx on board.posts (author_id);

-- Supabase 공개 API 역할(anon, authenticated)은 이 스키마에 접근할 수 없습니다.
revoke all on schema board from public, anon, authenticated;
revoke all on all tables in schema board from public, anon, authenticated;
alter default privileges in schema board revoke all on tables from public, anon, authenticated;

-- RLS 를 켜고, 앱 전용 계정(board_app)에만 허용하는 정책을 둡니다.
alter table board.users enable row level security;
alter table board.posts enable row level security;

-- 앱 전용 로그인 계정. 비밀번호는 저장소에 남기지 않고 따로 설정합니다.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'board_app') then
    create role board_app login noinherit;
  end if;
end $$;

grant usage on schema board to board_app;
grant select, insert, update, delete on board.users, board.posts to board_app;

create policy board_app_users on board.users for all to board_app using (true) with check (true);
create policy board_app_posts on board.posts for all to board_app using (true) with check (true);
