# 算力公社 · suanli-gongshe

> 显卡不摸鱼，算力来串门。

公益算力互助社区。有富余算力的人，来帮一把暂时算力紧缺的开源项目。

- 求助者在**求助墙**登记自己的 GitHub 仓库 + 一个**必填的 GitHub Issue 链接** + 一句话诉求
- 愿意帮忙的人在卡片**评论区**留言、对接
- 需求细节（环境、日志、验收）写在 GitHub Issue 里，平台只在项目层留痕、不复制 issue 内容
- 状态流转：`求援中 → 已对接 → 已解决`，另有 `已撤回`；只有作者能改

技术栈：**Next.js 16 (App Router, React 19) · Supabase (Postgres) · Better Auth (GitHub OAuth)**

## 快速开始

```bash
npm install
cp .env.example .env.local   # 填 Supabase / Better Auth / GitHub OAuth 变量（见下）

# 本地 Supabase（可选，需要 Docker）：会起一套本地 docker 栈（API 54321，DB 54322，Studio 54323）
npx supabase start

# 建表（读取 .env.local 的 DATABASE_URL，幂等）
npm run db:migrate

npm run dev   # http://127.0.0.1:3100
```

### 环境变量（`.env.example`）

| 变量 | 说明 |
| --- | --- |
| `DATABASE_URL` | Postgres 直连串（本地 `postgresql://postgres:postgres@127.0.0.1:54322/postgres`；云端 Supabase → Connect → 取连接串） |
| `BETTER_AUTH_SECRET` | Better Auth 签名密钥，`openssl rand -base64 32` |
| `BETTER_AUTH_URL` | 站点地址（本地 `http://127.0.0.1:3100`） |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | GitHub OAuth App 凭据（见下） |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` | Supabase 项目凭据（`supabase start` 会打印；当前代码用 `DATABASE_URL` 直连，这三个是给后续 Supabase 客户端 SDK 预留） |
| `DEV_LOGIN` | `1` 时启用本地开发模拟登录 `/api/dev/login?login=<name>`（仅非生产） |

### GitHub OAuth App

GitHub → Settings → Developer settings → OAuth Apps → New OAuth App：

- Homepage URL：`http://127.0.0.1:3100`
- Authorization callback URL：`http://127.0.0.1:3100/api/auth/callback/github`

把 Client ID / Client Secret 填进 `.env.local` 的 `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`，重启 dev。
登录走 Better Auth 的 GitHub social provider，scope 默认 `read:user user:email`。

### 没配 GitHub OAuth 时（本地开发）

`.env.local` 里 `DEV_LOGIN=1` 时，「用 GitHub 登录」按钮会走一个模拟登录弹层：
点确认会跳到 `/api/dev/login?login=linyan`，它直接建 user + session 并签好 Better Auth 的 session cookie，
登录后的账号是 `linyan`（设计稿里的示例用户）。生产（`NODE_ENV=production`）下这个路由返回 404。

## 目录结构

```
suanli-gongshe/
├── src/
│   ├── app/
│   │   ├── layout.tsx            根布局（引入 od-layout.css / design.css / pages.css）
│   │   ├── page.tsx              入口 → <AppClient />
│   │   ├── od-layout.css         设计稿的 OD layout primitives（@layer od-layout）
│   │   ├── design.css            设计稿 style.css（原样搬入）
│   │   ├── pages.css             设计稿 pageStyle 的那段样式（表单/详情/评论/弹层）
│   │   └── api/
│   │       ├── auth/[...all]/route.ts     Better Auth handler（toNextJsHandler）
│   │       ├── config/route.ts            /api/config（GitHub OAuth 是否配置、devLogin 是否开启）
│   │       ├── requests/route.ts          GET 列表 / POST 登记（登录才可，issue 必填校验）
│   │       ├── requests/[id]/route.ts     GET 详情 / PATCH 改状态（仅作者，白名单流转）
│   │       ├── requests/[id]/comments/route.ts  POST 评论（登录才可）
│   │       ├── github/repos/route.ts      GitHub：我的仓库列表
│   │       ├── github/issues/route.ts     GitHub：仓库 open issues / 我的 open issues
│   │       └── dev/login/route.ts         本地开发模拟登录（生产关闭）
│   ├── components/
│   │   ├── AppClient.tsx          客户端主组件：hash 路由 + 求助墙 + 登记表单 + 详情/评论
│   │   ├── Icon.tsx               11 个线性图标 + 9 个像素头像
│   │   ├── ui.tsx                 UiProvider：toast + <dialog> 确认/登录弹层
│   │   └── time.ts                「刚刚 / N 分钟前 / N 小时前」
│   └── lib/
│       ├── db.ts                  pg Pool（globalThis 复用）
│       ├── auth.ts                Better Auth 配置（GitHub provider + user.githubLogin 扩展字段）
│       ├── auth-client.ts         createAuthClient()（better-auth/react）
│       ├── requests.ts            数据访问：list / get / create / addComment / setRequestStatus
│       ├── validation.ts          repo / issue URL / summary 校验（与设计稿一致）
│       ├── github.ts              GitHub REST 封装（repos / repo issues / my issues）
│       ├── github-session.ts      从 account 表取 GitHub accessToken
│       └── types.ts               状态、标签、流转表
├── supabase/
│   ├── config.jsonc               supabase init 生成（本地栈配置）
│   └── migrations/0001_init.sql   Better Auth 4 表 + requests + comments
├── scripts/migrate.mjs            应用 migrations/*.sql（_migrations 表记录，幂等）
├── public/images/                 logo.svg github.svg gpu.png meadow.png（设计稿素材）
├── .env.example
└── README.md
```

## 数据模型（`supabase/migrations/0001_init.sql`）

**Better Auth**（列名/类型对齐 better-auth 1.7.32 `getAuthTables()`）：

| 表 | 字段 |
| --- | --- |
| `user` | id, name, email(unique), emailVerified, image, createdAt, updatedAt, **githubLogin**（扩展字段） |
| `session` | id, expiresAt, token(unique), createdAt, updatedAt, ipAddress, userAgent, userId → user.id |
| `account` | id, accountId, providerId, userId, accessToken, refreshToken, idToken, accessTokenExpiresAt, refreshTokenExpiresAt, scope, password, createdAt, updatedAt |
| `verification` | id, identifier, value, expiresAt, createdAt, updatedAt |

**业务**：

| 表 | 字段 |
| --- | --- |
| `requests` | id bigserial, repo, issue_url(unique), issue_number, summary(1..120), status in (open/paired/solved/closed), author_id → user.id, author_login, author_image, created_at, updated_at |
| `comments` | id bigserial, request_id → requests.id, author_id → user.id, author_login, author_image, text, created_at |

状态流转（`src/lib/types.ts`）：`open → [paired, closed]`，`paired → [solved, closed]`，`solved → []`，`closed → []`。

## API

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/requests` | 全部求助（带评论），新的在前 |
| POST | `/api/requests` | 登记。需登录；body `{repo, issue, summary}`；校验失败 400 `{errors}`；同一 issue 重复 409 |
| GET | `/api/requests/:id` | 一条求助 |
| PATCH | `/api/requests/:id` | 改状态。需登录且为作者；非作者 403；非法流转 409 |
| POST | `/api/requests/:id/comments` | 发评论。需登录；空内容 400 |
| GET | `/api/github/repos` | 当前用户 GitHub 仓库（需要 GitHub 登录给的 accessToken） |
| GET | `/api/github/issues?repo=owner/name` | 仓库的 open issues；不带 repo 时返回当前用户自己开的 open issues |
| GET | `/api/config` | `{githubOAuth, devLogin}` |
| * | `/api/auth/*` | Better Auth（GitHub OAuth 登录 / 回调 / get-session / sign-out） |
| GET | `/api/dev/login?login=linyan` | 本地开发模拟登录（非生产 + `DEV_LOGIN=1`） |

## 线上部署（Vercel + Supabase 云 + mutualgrid.online）

- **生产站点**：<https://mutualgrid.online>（`www.mutualgrid.online` 同）
- **Vercel**：项目 `kindred-works/suanli-gongshe`，已连接 GitHub 仓库 `kindredzhang/suanli-gongshe` → push 到 `main` 自动部署（也可手动 `vercel deploy --prod`）
- **Supabase**：云项目 `kindred-lab`（ref `slnzfctpqknzzuemujla`，Northeast Asia Tokyo），迁移 `0001_init.sql` 已应用
- **DNS**（Spaceship）：`A @ → 216.198.79.1`、`A @ → 64.29.17.1`、`CNAME www → c2a9a9a56b1da874.vercel-dns-017.com`
- **GitHub OAuth App**：`算力公社 MutualGrid`，callback 同时登记了 `https://mutualgrid.online/api/auth/callback/github` 与 `http://127.0.0.1:3100/api/auth/callback/github`

Vercel 上的 9 个环境变量（production）：`NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`、`SUPABASE_SERVICE_ROLE_KEY`、`DATABASE_URL`、`BETTER_AUTH_SECRET`、`BETTER_AUTH_URL=https://mutualgrid.online`、`GITHUB_CLIENT_ID`、`GITHUB_CLIENT_SECRET`、`DEV_LOGIN=0`。

### 踩过的坑（别再踩）

1. **`DATABASE_URL` 必须用 Supabase 的 Transaction pooler（端口 6543）**，不能用 Session pooler（5432）。
   session pooler 每台机 pool_size 只有 15；Vercel 的 lambda 会被冻结、连接不释放 → `EMAXCONNSESSION max clients reached in session mode`，所有 `/api/auth/*` 500。
   `src/lib/db.ts` 在 serverless（`VERCEL` 环境变量）下用 `max: 1` + `allowExitOnIdle: true`；本地仍 `max: 5`。
2. **`user.githubLogin` 的 Better Auth 字段必须 `input: true`**：`parseAdditionalUserInputFromProviderProfile` 会跳过 `input: false` 的字段，
   `mapProfileToUser` 返回的 `githubLogin` 会写不进去（实测 null，显示名退化成 `kindred` 而不是 `kindredzhang`）。
   另加 `overrideUserInfoOnSignIn: true`，老用户重新登录会同步最新 profile。
3. **`vercel env add` / `vercel ls` 在本机要带代理**：`HTTPS_PROXY=http://127.0.0.1:7890 HTTP_PROXY=http://127.0.0.1:7890 NO_PROXY=localhost,127.0.0.1`，否则 `api.vercel.com` 超时。
4. **不要 `form.submit()` 提交 GitHub OAuth 授权表单**：会丢掉 submit 按钮的 `authorize=1` 字段 → 被当成「拒绝授权」（`access_denied`）。要么真实点击，要么加 hidden `authorize=1`。
5. **`npx tsc --noEmit` 只是类型检查**；改了 `src/lib/db.ts` / `auth.ts` 后必须重新 `vercel deploy --prod` 才会生效。

## 「从 GitHub 直接获取链接」（预留能力）

登记表单里有两个下拉：

- **从我的仓库选择** → `GET /api/github/repos` → GitHub `GET /user/repos`
- **选择该仓库的 Issue** → `GET /api/github/issues?repo=owner/name` → GitHub `GET /repos/{owner}/{repo}/issues`

实现：`src/lib/github.ts`（REST 封装）+ `src/lib/github-session.ts`（从 Better Auth 的 `account` 表读 GitHub accessToken）。
没有 GitHub token（例如本地 dev 模拟登录）时接口返回 `{repos:[], error:"NO_GITHUB_TOKEN"}`，前端提示手动填写，不报错。

> 当前 OAuth scope 只有 `read:user user:email`，所以：
> - 「该仓库的 Issue」对公开仓库可用
> - 「我的仓库」里的**私有仓库**、以及需要 `repo` scope 的接口会拿不到 —— 要完整支持需在 `src/lib/auth.ts` 的 github provider 里加 `scope: ["repo"]`（会让 GitHub 授权页多要一个 repo 权限）。

## 视觉

完全沿用 OpenDesign 产出的设计稿 v1：

- 薄荷绿主色 `#098653` / `#effbf5` 底色体系，像素风显卡插画（`public/images/gpu.png`、`meadow.png`）+ 像素头像
- 桌面 3 列 → 平板 2 列 → 手机 1 列（`design.css` 的媒体查询原样保留）
- slogan：**显卡不摸鱼，算力来串门。**
- splash 路由：`#home` `#new` `#a/<id>` `#mine`（与设计稿一致）

设计稿来源：`../outputs/suanli-gongshe/`（OpenDesign + Pi + GPT-6.3 Astra high 产出）
