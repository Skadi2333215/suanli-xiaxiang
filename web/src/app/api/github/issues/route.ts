import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getGitHubAccessToken } from "@/lib/github-session";
import { listRepoIssues, listViewerIssues } from "@/lib/github";

export const dynamic = "force-dynamic";

/**
 * 从 GitHub 直接拉 Issue：
 *   /api/github/issues?repo=owner/name  → 该仓库的 open issues（登记表单「选择该仓库的 Issue」）
 *   /api/github/issues                  → 当前用户自己开的 open issues
 */
export async function GET(req: Request) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const token = await getGitHubAccessToken(session.user.id);
  if (!token) return NextResponse.json({ issues: [], error: "NO_GITHUB_TOKEN" }, { status: 200 });

  const repo = new URL(req.url).searchParams.get("repo")?.trim();
  if (repo) {
    const [owner, name] = repo.split("/");
    if (!owner || !name) return NextResponse.json({ issues: [], error: "BAD_REPO" }, { status: 400 });
    const out = await listRepoIssues(token, owner, name);
    return NextResponse.json(out);
  }
  const out = await listViewerIssues(token);
  return NextResponse.json(out);
}
