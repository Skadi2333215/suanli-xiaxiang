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
      // 每次 GitHub 登录都用最新 profile 更新 user（name/image/githubLogin）
      overrideUserInfoOnSignIn: true,
      mapProfileToUser: (profile) => ({
        githubLogin: (profile as { login?: string }).login ?? null,
      }),
    },
  },
  user: {
    additionalFields: {
      // GitHub 用户名（登录名），用于展示与仓库归属判断。
      // 注意：input 不能是 false。Better Auth 的 parseAdditionalUserInputFromProviderProfile
      // 会跳过 input:false 的字段 → mapProfileToUser 返回的 githubLogin 会写不进来（实测 null）。
      githubLogin: { type: "string", required: false, input: true },
    },
  },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
