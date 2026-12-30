<p align="center">
  <img src="public/images/gpu.png" alt="算力下乡 · 带着爱心来串门的像素显卡" width="240">
</p>

<h1 align="center">算力下乡 · 赛博扶贫（官方网站 · 线上求助墙）</h1>

<p align="center"><strong>显卡不摸鱼，算力来串门。</strong></p>

<p align="center"><a href="https://mutualgrid.online">mutualgrid.online</a> · <a href="https://github.com/wanhenger/suanli-xiaxiang">算力下乡主仓库</a> · <a href="https://github.com/wanhenger/suanli-xiaxiang/tree/main/web">网站源码 web/</a></p>

> **算力下乡** 是 [小白龙 Mars](https://github.com/wanhenger) 在抖音发起的一场志愿互助：把闲着的算力、时间和经验，用在真实的开发问题上。
> 主仓库在 **[wanhenger/suanli-xiaxiang](https://github.com/wanhenger/suanli-xiaxiang)** —— 求助帖模板、贡献登记、志愿者荣誉墙、规则都以主仓库为准。
> **`web/` 目录是「算力下乡」的官方网站**（线上地址 [mutualgrid.online](https://mutualgrid.online)）：把大家的求助摆到一个能按状态筛选、能评论对接的页面上，让「谁在求助、谁在帮」更直观。网站由 [kindredzhang](https://github.com/kindredzhang) 主导开发和维护，欢迎一起提 PR。

- 求助者在**求助墙**登记自己的 GitHub 仓库 + 一句话诉求；有对应的 GitHub Issue 就贴上链接（**选填**），没有也可以直接登记
- 愿意帮忙的人在卡片**评论区**留言、对接
- 需求细节（环境、日志、验收）写在 GitHub Issue 里，平台只在项目层留痕、不复制 issue 内容
- 状态流转：`求援中 → 已对接 → 已解决`，另有 `已撤回`；只有作者能改
- 登录、仓库列表、Issue 下拉全部走 GitHub（Better Auth + GitHub OAuth），不用单独注册账号

### 在主仓库里的位置

| | 是什么 | 去哪儿 |
| --- | --- | --- |
| **主仓库** | 算力下乡（[wanhenger/suanli-xiaxiang](https://github.com/wanhenger/suanli-xiaxiang)） | 求助帖模板、贡献登记、荣誉墙、发起人小白龙 Mars 的规则 |
| **`web/` 目录** | 算力下乡官方网站（[mutualgrid.online](https://mutualgrid.online)），源码在主仓库 `web/` 下 | 线上求助墙；首页的「求 Star」和「主仓库」链接都指向主仓库 |

主仓库的求助流程（在 GitHub 开 issue、按模板填、等志愿者来认领）不变；官网只是把求助信息汇总展示，方便更直观地看到「谁在求助」。

技术栈：**Next.js 16 (App Router, React 19) · Supabase (Postgres) · Better Auth (GitHub OAuth) · Vercel**

## 功能特性

| 功能 | 说明 |
| --- | --- |
| 求助墙 | 全部登记按时间倒序平铺；可按 `全部 / 求援中 / 已对接 / 已解决` 筛选 |
| 登记求助 | 填 GitHub 仓库 + 一句话诉求（1–120 字）；GitHub Issue 链接**选填**，填了会校验格式与仓库归属 |
| GitHub 直连 | 登录后「从我的仓库选择」拉你的仓库；选了仓库后「选择该仓库的 Issue」拉它的 open issues，一键带出链接 |
| 评论区 | 每张卡一条平铺评论流，作者带「作者」标记；Ctrl/⌘+Enter 快捷发表 |
| 状态流转 | 作者可在详情页把求助标记为「已对接」「已解决」或「撤回求助」，非法流转被服务端拒绝 |
| 我的登记 | 只看自己登记过的求助 |
| 主仓库入口 | 首页底部有一张「算力下乡 · 赛博扶贫」卡片：**[主仓库](https://github.com/wanhenger/suanli-xiaxiang)**（「给主仓库求 Star」按钮指向它）排第一，**官网站点**（本站 [mutualgrid.online](https://mutualgrid.online)）排第二，都在新窗口打开 |
| 登录 | GitHub OAuth（Better Auth）；本地无 OAuth 凭据时可用 `DEV_LOGIN` 模拟账号 `linyan` 走通全流程 |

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
web/                      ← 本目录（主仓库的 web/）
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
│   │       ├── requests/route.ts          GET 列表 / POST 登记（登录才可；repo+summary 必填，issue 选填）
│   │       ├── requests/[id]/route.ts     GET 详情 / PATCH 改状态（仅作者，白名单流转）
│   │       ├── requests/[id]/comments/route.ts  POST 评论（登录才可）
│   │       ├── github/repos/route.ts      GitHub：我的仓库列表
│   │       ├── github/issues/route.ts     GitHub：仓库 open issues / 我的 open issues
│   │       └── dev/login/route.ts         本地开发模拟登录（生产关闭）
│   ├── components/
│   │   ├── AppClient.tsx          客户端主组件：hash 路由 + 求助墙 + 登记表单 + 详情/评论 + 首页求 Star 卡片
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
│   └── migrations/
│       ├── 0001_init.sql          Better Auth 4 表 + requests + comments
│       └── 0002_issue_optional.sql  issue_url / issue_number 改可空（issue 选填）
├── scripts/migrate.mjs            应用 migrations/*.sql（_migrations 表记录，幂等）
├── public/images/                 logo.svg github.svg gpu.png meadow.png（设计稿素材）
├── .env.example
└── README.md
```

## 数据模型（`supabase/migrations/`）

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
| `requests` | id bigserial, repo, **issue_url(unique, 可空)**, **issue_number(可空)**, summary(1..120), status in (open/paired/solved/closed), author_id → user.id, author_login, author_image, created_at, updated_at |
| `comments` | id bigserial, request_id → requests.id, author_id → user.id, author_login, author_image, text, created_at |

状态流转（`src/lib/types.ts`）：`open → [paired, closed]`，`paired → [solved, closed]`，`solved → []`，`closed → []`。

## API

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/requests` | 全部求助（带评论），新的在前 |
| POST | `/api/requests` | 登记。需登录；body `{repo, issue?, summary}`（**issue 可省略 / 空串 / null**）；校验失败 400 `{errors}`；同一 issue 重复 409（空 issue 不算重复，可多条） |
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
- **Vercel**：项目 `kindred-works/suanli-gongshe`，当前连接 GitHub 仓库 `kindredzhang/suanli-gongshe` → push 到 `main` 自动部署（也可手动 `vercel deploy --prod`）。代码并入主仓库 `web/` 后，可把 Vercel 项目的 Root Directory 改为 `web` 并改连主仓库，或继续由 `kindredzhang/suanli-gongshe` 镜像部署
- **Supabase**：云项目 `kindred-lab`（ref `slnzfctpqknzzuemujla`，Northeast Asia Tokyo），迁移 `0001_init.sql` + `0002_issue_optional.sql` 已应用
- **DNS**（Spaceship）：`A @ → 216.198.79.1`、`A @ → 64.29.17.1`、`CNAME www → c2a9a9a56b1da874.vercel-dns-017.com`
- **GitHub OAuth App**：`算力公社 MutualGrid`（GitHub 上的 app 名字，改不动就算了），callback 同时登记了 `https://mutualgrid.online/api/auth/callback/github` 与 `http://127.0.0.1:3100/api/auth/callback/github`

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

## 设计与视觉

完全沿用 OpenDesign 产出的设计稿 v1，实现时把设计稿的三段 CSS 原样搬进 `src/app/{od-layout,design,pages}.css`（没有换 Tailwind，保证视觉 1:1）：

- **主色**：薄荷绿 `#098653`（主按钮）/ `#effbf5`（首屏底色）/ `#e0f7eb`（浅绿高亮），深墨绿文字 `#122420`，白卡片 + 细边框 `#dfe6e3`
- **像素风**：首屏右侧的像素显卡插画 `public/images/gpu.png`（带着爱心来串门）、草地远景 `meadow.png`、像素头像（`Icon.tsx` 里 9 个 16×16 调色板头像，按用户 login 稳定取一个）
- **首屏**：slogan「**显卡不摸鱼，算力来串门。**」+ 一句话定位 + 主按钮「登记求助」/ 次按钮「看看谁在求助 ↓」，背景是点阵 + 草地
- **版式**：`wrap` 容器 `min(1200px, 100% - edge*2)`；求助墙卡片桌面 3 列 → 平板 2 列 → 手机 1 列；手机端（≤767px）header 变两行、hero 居中、按钮撑满
- **字体**：中文走 `PingFang SC / Microsoft YaHei / Noto Sans CJK`，拉丁字母走系统 UI 字体
- **动效**：统一 `--time: 180ms ease-out`；卡片 hover 轻抬；`prefers-reduced-motion` 下全部关掉
- **路由**：hash 路由 `#home` `#new` `#a/<id>` `#mine`（与设计稿一致，无刷新切页）
- **主仓库卡片**：求助墙下方一张「算力下乡 · 赛博扶贫」卡片（`#source`），左边星标 icon、中间两行入口 —— **主仓库** `wanhenger/suanli-xiaxiang`（排第一）+ **官网站点** `mutualgrid.online`，右边黑色「给主仓库求 Star」按钮（GitHub 图标 + 黄星）指向主仓库；外链新窗口打开，手机端按钮撑满一行

首页首屏长这样（显卡 logo 就是上面那张 `public/images/gpu.png`）：

| 桌面 | 手机 |
| --- | --- |
| ![首页桌面版](docs/screenshot-home-desktop.png) | ![首页手机版](docs/screenshot-home-mobile.png) |

> 截图放在 `docs/`：`screenshot-home-desktop.png`（1440 宽）、`screenshot-home-mobile.png`（390 宽）、`screenshot-form.png`（登记表单）。

设计稿来源：`../outputs/suanli-gongshe/`（OpenDesign + Pi + GPT-6.3 Astra high 产出）

## 共同开发 / 参与贡献

> 先提醒一句：**「算力下乡」的主仓库就是 [wanhenger/suanli-xiaxiang](https://github.com/wanhenger/suanli-xiaxiang)**，网站代码在它下面的 `web/` 目录。
> 想求助、想登记贡献、想上志愿者荣誉墙、想看规则 —— 都请去主仓库。`web/` 只做「官方网站 + 线上求助墙」这一件事，别让志愿者的力量分散。

欢迎一起把这个官网做得更好用。参与方式：

1. **用起来**：去 <https://mutualgrid.online> 登记你的求助，或者帮别人一把。
2. **给主仓库点 Star**：去 [wanhenger/suanli-xiaxiang](https://github.com/wanhenger/suanli-xiaxiang) 点个 Star，这是对发起人和志愿者最直接的支持。
3. **提 Issue**：网站的 bug、想法、体验问题可以在主仓库开 GitHub Issue（[新建 Issue](https://github.com/wanhenger/suanli-xiaxiang/issues/new)），标题加 `[官网]` 前缀方便区分，最好说清复现步骤或使用场景；**关于求助内容/贡献登记的，请按主仓库模板走**。
4. **提 PR**：
   - Fork 主仓库 → 从 `main` 切一个分支（如 `web/feat-xxx`、`web/fix-xxx`）
   - `cd web` 后按「快速开始」跑起来（`npm install` → `npm run db:migrate` → `npm run dev`）
   - 改动尽量小而聚焦，一个 PR 只做一件事；提交前跑 `npx tsc --noEmit`（有 lint 脚本的话也跑一下）
   - PR 描述里写清楚：改了什么、为什么、怎么验证的；有界面改动的附一张截图
5. **开发约定**：
   - 只改 `web/` 目录，不要动主仓库根目录的统计脚本、志愿者档案和汇总文件
   - 样式沿用 `design.css` / `pages.css` 里的 CSS 变量与类名，不引入 UI 框架
   - 服务端校验（`src/lib/validation.ts`）与前端表单校验保持同一套规则
   - 数据库改动用新的迁移文件 `supabase/migrations/000N_xxx.sql`，不要改已应用的旧文件（`node scripts/migrate.mjs` 会按文件名记录到 `_migrations`，幂等）
   - 不提交 `.env.local`、`.vercel/` 等本地文件（已在 `.gitignore`）
6. **交流**：可以直接在主仓库 GitHub Issue / PR 里讨论；遇到问题也可以在站内求助墙上开一条登记。

## 致谢

- **算力下乡** 主仓库：[wanhenger/suanli-xiaxiang](https://github.com/wanhenger/suanli-xiaxiang)，发起人小白龙 Mars
- 网站初版作者：[kindredzhang](https://github.com/kindredzhang)（网站代码原本独立在 `kindredzhang/suanli-gongshe`，2026-12 并入主仓库 `web/`，保留完整提交记录与署名）
- 设计稿：OpenDesign + Pi + GPT-6.3 Astra（high）产出
- 像素显卡 / 草地 / 头像：设计稿自带素材
- 技术栈：[Next.js](https://nextjs.org) · [Supabase](https://supabase.com) · [Better Auth](https://www.better-auth.com) · [Vercel](https://vercel.com)
