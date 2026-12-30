import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** 前端启动时拿一次：GitHub OAuth 是否已配置、本地 dev 登录是否可用 */
export async function GET() {
  return NextResponse.json({
    githubOAuth: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
    devLogin: process.env.NODE_ENV !== "production" && process.env.DEV_LOGIN === "1",
  });
}
