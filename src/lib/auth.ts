import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { getPool } from "./db";

/**
 * Better Auth：GitHub OAuth 登录。
 * 数据库用 Supabase 的 Postgres（pg Pool 直连）。
 */
export const auth = betterAuth({
  database: getPool(),
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
      // 默认 scope 是 read:user + user:email，足够读公开仓库/issue（见 lib/github.ts）
      mapProfileToUser: (profile) => ({
        githubLogin: (profile as { login?: string }).login ?? null,
      }),
    },
  },
  user: {
    additionalFields: {
      // GitHub 用户名（小写登录名），用于展示与仓库归属判断；登录时自动写入
      githubLogin: { type: "string", required: false, input: false },
    },
  },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
