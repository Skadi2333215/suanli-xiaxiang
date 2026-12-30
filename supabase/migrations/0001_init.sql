-- 算力下乡 · 赛博扶贫（线上求助墙）初始 schema
-- 1) Better Auth 的 4 张表（user / session / account / verification）+ githubLogin 扩展字段
-- 2) 业务表：requests（求助登记）/ comments（评论）
-- 列名与类型对齐 better-auth 1.7.32 的 getAuthTables()：id 为 text，date 为 timestamptz，boolean 为 boolean

-- ── Better Auth ────────────────────────────────────────────────────────────

create table if not exists "user" (
  "id"            text        not null primary key,
  "name"          text        not null,
  "email"         text        not null unique,
  "emailVerified" boolean     not null default false,
  "image"         text,
  "createdAt"     timestamptz not null default now(),
  "updatedAt"     timestamptz not null default now(),
  "githubLogin"   text
);

create table if not exists "session" (
  "id"        text        not null primary key,
  "expiresAt" timestamptz not null,
  "token"     text        not null unique,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  "ipAddress" text,
  "userAgent" text,
  "userId"    text        not null references "user"("id") on delete cascade
);
create index if not exists "session_userId_idx" on "session"("userId");

create table if not exists "account" (
  "id"                      text        not null primary key,
  "accountId"               text        not null,
  "providerId"              text        not null,
  "userId"                  text        not null references "user"("id") on delete cascade,
  "accessToken"             text,
  "refreshToken"            text,
  "idToken"                 text,
  "accessTokenExpiresAt"    timestamptz,
  "refreshTokenExpiresAt"   timestamptz,
  "scope"                   text,
  "password"                text,
  "createdAt"               timestamptz not null default now(),
  "updatedAt"               timestamptz not null default now()
);
create index if not exists "account_userId_idx" on "account"("userId");

create table if not exists "verification" (
  "id"         text        not null primary key,
  "identifier" text        not null,
  "value"      text        not null,
  "expiresAt"  timestamptz not null,
  "createdAt"  timestamptz not null default now(),
  "updatedAt"  timestamptz not null default now()
);

-- ── 算力下乡 · 赛博扶贫 业务表 ───────────────────────────────────────────────────────

create table if not exists requests (
  id            bigserial   primary key,
  repo          text        not null,                 -- GitHub owner/repo（从 issue 链接归一化）
  issue_url     text        not null unique,          -- GitHub Issue 链接（必填）
  issue_number  text        not null,
  summary       text        not null check (char_length(summary) between 1 and 120),
  status        text        not null default 'open'
                check (status in ('open', 'paired', 'solved', 'closed')),
  author_id     text        not null references "user"("id") on delete cascade,
  author_login  text        not null,                  -- 冗余 GitHub login，列表直接显示
  author_image  text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists requests_status_idx on requests(status);
create index if not exists requests_author_idx on requests(author_id);
create index if not exists requests_created_idx on requests(created_at desc);

create table if not exists comments (
  id            bigserial   primary key,
  request_id    bigint      not null references requests(id) on delete cascade,
  author_id     text        not null references "user"("id") on delete cascade,
  author_login  text        not null,
  author_image  text,
  text          text        not null check (char_length(trim(text)) > 0),
  created_at    timestamptz not null default now()
);
create index if not exists comments_request_idx on comments(request_id, created_at);
