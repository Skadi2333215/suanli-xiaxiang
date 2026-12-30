/**
 * GitHub 辅助能力 —— 「预留的从 GitHub 直接获取链接的能力」。
 *
 * 登录用的是 Better Auth 的 GitHub OAuth（scope: read:user user:email）。
 * 这里用登录后拿到的 GitHub access token 调 GitHub REST API，帮用户直接拿链接：
 *   - 列出该用户的仓库（登记表单里「从我的仓库选择」）
 *   - 列出仓库的 open issues（「选择该仓库的 Issue」）
 *   - 列出该用户自己开的 issues（myIssues）
 *
 * 读公开数据只需要 token 是有效 GitHub OAuth token；私有仓库需要 token 带 repo scope，
 * 没带时 GitHub 会返回 404/403，这里如实返回空列表并带 error 给前端提示。
 */

export interface GhRepo {
  fullName: string;
  htmlUrl: string;
  description: string | null;
  private: boolean;
  updatedAt: string;
}

export interface GhIssue {
  number: number;
  title: string;
  htmlUrl: string;
  repo: string;
  state: string;
  updatedAt: string;
}

const API = "https://api.github.com";

function headers(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "suanli-gongshe",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

async function ghGet<T>(url: string, token: string): Promise<{ ok: boolean; status: number; data: T | null }> {
  try {
    const res = await fetch(url, { headers: headers(token), cache: "no-store" });
    if (!res.ok) return { ok: false, status: res.status, data: null };
    return { ok: true, status: res.status, data: (await res.json()) as T };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

/** 当前登录用户（用来把 GitHub login 写到 user.githubLogin，并展示） */
export async function getViewer(token: string): Promise<{ id: number; login: string; avatarUrl: string; name: string | null } | null> {
  const r = await ghGet<{ id: number; login: string; avatar_url: string; name: string | null }>(`${API}/user`, token);
  if (!r.ok || !r.data) return null;
  return { id: r.data.id, login: r.data.login, avatarUrl: r.data.avatar_url, name: r.data.name };
}

/** 当前用户的仓库（按更新时间倒序，最多 100 个） */
export async function listViewerRepos(token: string): Promise<{ repos: GhRepo[]; error?: string }> {
  const r = await ghGet<Array<{ full_name: string; html_url: string; description: string | null; private: boolean; updated_at: string }>>(
    `${API}/user/repos?per_page=100&sort=updated&affiliation=owner,collaborator,organization_member`,
    token,
  );
  if (!r.ok || !r.data) {
    return { repos: [], error: r.status === 401 ? "GitHub 授权已失效，请重新登录。" : `GitHub API 返回 ${r.status}` };
  }
  return {
    repos: r.data.map((x) => ({
      fullName: x.full_name,
      htmlUrl: x.html_url,
      description: x.description,
      private: x.private,
      updatedAt: x.updated_at,
    })),
  };
}

/** 某个仓库的 open issues（去掉 PR：GitHub 的 issues 接口会混入 pull_request） */
export async function listRepoIssues(
  token: string,
  owner: string,
  repo: string,
): Promise<{ issues: GhIssue[]; error?: string }> {
  const r = await ghGet<Array<{ number: number; title: string; html_url: string; state: string; updated_at: string; pull_request?: unknown }>>(
    `${API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues?state=open&per_page=50`,
    token,
  );
  if (!r.ok || !r.data) {
    return { issues: [], error: r.status === 404 ? "找不到这个仓库（或没有权限）。" : `GitHub API 返回 ${r.status}` };
  }
  return {
    issues: r.data
      .filter((x) => !x.pull_request)
      .map((x) => ({
        number: x.number,
        title: x.title,
        htmlUrl: x.html_url,
        repo: `${owner}/${repo}`,
        state: x.state,
        updatedAt: x.updated_at,
      })),
  };
}

/** 当前用户自己开的 open issues（GitHub search API） */
export async function listViewerIssues(token: string): Promise<{ issues: GhIssue[]; error?: string }> {
  const r = await ghGet<{ items?: Array<{ number: number; title: string; html_url: string; repository_url: string; state: string; updated_at: string }> }>(
    `${API}/search/issues?q=author:@me+is:issue+is:open&sort=updated&per_page=30`,
    token,
  );
  if (!r.ok || !r.data?.items) return { issues: [], error: `GitHub API 返回 ${r.status}` };
  return {
    issues: r.data.items.map((x) => ({
      number: x.number,
      title: x.title,
      htmlUrl: x.html_url,
      repo: x.repository_url.replace("https://api.github.com/repos/", ""),
      state: x.state,
      updatedAt: x.updated_at,
    })),
  };
}
