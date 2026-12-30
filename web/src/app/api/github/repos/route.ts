import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getGitHubAccessToken } from "@/lib/github-session";
import { listViewerRepos } from "@/lib/github";

export const dynamic = "force-dynamic";

/**
 * 从 GitHub 直接拉当前登录用户的仓库列表（登记表单「从我的仓库选择」）。
 * 需要登录 + 有 GitHub access token。
 */
export async function GET(req: Request) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const token = await getGitHubAccessToken(session.user.id);
  if (!token) return NextResponse.json({ repos: [], error: "NO_GITHUB_TOKEN" }, { status: 200 });
  const out = await listViewerRepos(token);
  return NextResponse.json(out);
}
