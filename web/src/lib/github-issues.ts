/**
 * 主仓库（wanhenger/suanli-xiaxiang）的 `[求助]` Issue → 求助墙卡片。
 * 只读：拉主仓库公开 Issue，解析求助模板的字段，统一成 HelpRequest。
 * 用匿名 GitHub REST API（60 次/小时）；配了 GITHUB_TOKEN 时自动带上。
 */
import { MAIN_REPO, MAIN_REPO_URL } from "./repo";
import type { HelpRequest, RequestStatus } from "./types";
import { parseProject } from "./validation";

const API = "https://api.github.com";
/** 列表缓存 60 秒，避免每次请求都打到 GitHub（也省匿名配额） */
const LIST_TTL_MS = 60_000;
const COMMENTS_TTL_MS = 60_000;

export interface GhIssueRaw {
  number: number;
  title: string;
  body: string | null;
  state: "open" | "closed";
  state_reason?: string | null;
  user: { login: string; avatar_url: string } | null;
  html_url: string;
  created_at: string;
  updated_at: string;
  comments: number;
  pull_request?: unknown;
}

interface GhCommentRaw {
  id: number;
  body: string | null;
  user: { login: string; avatar_url: string } | null;
  created_at: string;
  html_url: string;
}

function headers(): Record<string, string> {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "suanli-gongshe",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

/* ── 求助模板字段解析 ─────────────────────────────────────────────────── */

export interface ParsedHelpBody {
  projectUrl: string | null;
  repo: string;
  problem: string;
  repro: string;
  goal: string;
}

function cleanSection(text: string): string {
  const t = text.trim();
  if (!t || /^_No response_$/i.test(t)) return "";
  return t;
}

/** 把 `### 标题` 分段的 Issue 正文拆成 { 标题: 内容 } */
export function splitSections(body: string): Array<{ heading: string; content: string }> {
  const out: Array<{ heading: string; content: string }> = [];
  let cur: { heading: string; lines: string[] } | null = null;
  for (const line of body.replace(/\r\n/g, "\n").split("\n")) {
    const m = line.match(/^###\s+(.+?)\s*$/);
    if (m) {
      if (cur) out.push({ heading: cur.heading, content: cur.lines.join("\n").trim() });
      cur = { heading: m[1], lines: [] };
    } else if (cur) {
      cur.lines.push(line);
    }
  }
  if (cur) out.push({ heading: cur.heading, content: cur.lines.join("\n").trim() });
  return out;
}

export function parseHelpBody(body: string | null): ParsedHelpBody {
  const sections = splitSections(body ?? "");
  const pick = (prefix: string) => cleanSection(sections.find((s) => s.heading.startsWith(prefix))?.content ?? "");
  const projectField = pick("项目或原 Issue 链接");
  const m = projectField.match(/https?:\/\/github\.com\/[^\s)）\]>]+/i) ?? (body ?? "").match(/https?:\/\/github\.com\/[^\s)）\]>]+/i);
  const projectUrl = m ? m[0].replace(/[.,;。，]+$/, "") : null;
  // 项目字段里可能是 owner/repo 纯文本，也可能是一句话；能解析出仓库就取 owner/repo
  const project = projectUrl ? parseProject(projectUrl.split("/issues/")[0].split("#")[0]) : parseProject(projectField);
  const repo = project.includes("/") ? project : "";
  const problem = pick("你卡在哪里");
  const repro = pick("复现步骤");
  const goal = pick("希望得到什么帮助");
  return { projectUrl: projectUrl && projectUrl.toLowerCase() !== MAIN_REPO_URL ? projectUrl : null, repo, problem, repro, goal };
}

export function cleanIssueTitle(title: string): string {
  return title.replace(/^\s*\[求助\]\s*/u, "").trim() || title.trim();
}

export function isHelpIssue(issue: { title: string; pull_request?: unknown }): boolean {
  return !issue.pull_request && /^\s*\[求助\]/u.test(issue.title);
}

export function githubStatus(issue: { state: string }): RequestStatus {
  // GitHub 只有 open / closed 两种状态；closed 的求助帖统一显示「已关闭」
  return issue.state === "closed" ? "closed" : "open";
}

export function issueToRequest(issue: GhIssueRaw, comments: HelpRequest["comments"] = []): HelpRequest {
  const parsed = parseHelpBody(issue.body);
  const title = cleanIssueTitle(issue.title);
  const summary = parsed.problem || title;
  return {
    id: `gh-${issue.number}`,
    source: "github",
    repo: parsed.repo,
    title,
    projectUrl: parsed.projectUrl,
    issueUrl: issue.html_url || `${MAIN_REPO_URL}/issues/${issue.number}`,
    issueNumber: String(issue.number),
    summary,
    repro: parsed.repro,
    goal: parsed.goal,
    status: githubStatus(issue),
    authorId: null,
    author: issue.user?.login ?? "unknown",
    authorImage: issue.user?.avatar_url ?? null,
    createdAt: new Date(issue.created_at).toISOString(),
    commentCount: comments.length || issue.comments || 0,
    comments,
  };
}

/* ── GitHub 拉取（带 60s 内存缓存） ───────────────────────────────────── */

interface CacheEntry<T> {
  at: number;
  value: T;
}

interface Pages<T> {
  ok: boolean;
  error?: string;
  items: T[];
}

// Follow GitHub's raw pages even if a page contains no help issues.
// Preserve opaque cursors in Link, but never send credentials to another origin.
async function fetchPages<T>(endpoint: string, key: (item: T) => number, include?: (item: T) => boolean): Promise<Pages<T>> {
  let url = new URL(endpoint);
  const visited = new Set<string>();
  const seen = new Set<number>();
  const items: T[] = [];
  const fail = (error: string) => ({ ok: false, error, items });
  try {
    for (;;) {
      if (url.origin !== API || visited.has(url.href)) return fail("INVALID_PAGINATION");
      visited.add(url.href);
      const response = await fetch(url.href, { headers: headers(), cache: "no-store", redirect: "error" });
      if (!response.ok) {
        const status = response.status;
        return fail(status === 403 || status === 429 ? "RATE_LIMITED" : status === 404 ? "NOT_FOUND" : `HTTP ${status}`);
      }
      const data: T[] = await response.json();
      if (!Array.isArray(data)) return fail("INVALID_RESPONSE");
      for (const item of data) {
        const id = key(item);
        if (!seen.has(id) && (!include || include(item))) items.push(item);
        seen.add(id);
      }
      const link = response.headers.get("link") ?? "";
      const next = link.match(/<([^>]+)>\s*;\s*rel="next"/i);
      if (!next) return { ok: true, items };
      url = new URL(next[1], url);
    }
  } catch {
    return fail("NETWORK");
  }
}

// Concurrent readers share one traversal. Never cache an incomplete page set.
function cachedPages<T>(ttl: number) {
  const cache = new Map<number, CacheEntry<Pages<T>>>();
  const pending = new Map<number, Promise<Pages<T>>>();
  return (id: number, load: () => Promise<Pages<T>>, force = false): Promise<Pages<T>> => {
    const entry = cache.get(id);
    if (!force && entry && Date.now() - entry.at < ttl) return Promise.resolve(entry.value);
    const current = pending.get(id);
    if (current) return current;
    const task = load().then((value) => {
      if (value.ok) {
        const now = Date.now();
        for (const [key, old] of cache) if (now - old.at >= ttl) cache.delete(key);
        cache.set(id, { at: now, value });
      }
      return value;
    }).finally(() => pending.delete(id));
    pending.set(id, task);
    return task;
  };
}

const issuePages = cachedPages<GhIssueRaw>(LIST_TTL_MS);
const commentPages = cachedPages<GhCommentRaw>(COMMENTS_TTL_MS);

export async function fetchMainRepoIssues(force = false) {
  const result = await issuePages(0, () => fetchPages<GhIssueRaw>(
    `${API}/repos/${MAIN_REPO}/issues?state=all&per_page=100&sort=created&direction=desc`,
    (issue) => issue.number, isHelpIssue,
  ), force);
  return { ok: result.ok, error: result.error, issues: result.items };
}

export async function fetchIssue(
  number: number,
): Promise<{ ok: boolean; error?: string; issue?: GhIssueRaw }> {
  // 复用列表结果。若列表刷新不全或有新帖，再单独查原帖。
  const list = await fetchMainRepoIssues();
  const hit = list.issues.find((i) => i.number === number);
  if (hit) return { ok: true, issue: hit };
  try {
    const res = await fetch(`${API}/repos/${MAIN_REPO}/issues/${number}`, {
      headers: headers(),
      next: { revalidate: 60 },
    });
    if (!res.ok) return { ok: false, error: res.status === 404 ? "NOT_FOUND" : `HTTP ${res.status}` };
    const issue = (await res.json()) as GhIssueRaw;
    if (!isHelpIssue(issue)) return { ok: false, error: "NOT_FOUND" };
    return { ok: true, issue };
  } catch {
    return { ok: false, error: "NETWORK" };
  }
}

export async function fetchIssueComments(number: number) {
  const result = await commentPages(number, () => fetchPages<GhCommentRaw>(
    `${API}/repos/${MAIN_REPO}/issues/${number}/comments?per_page=100&sort=created&direction=asc`,
    (comment) => comment.id,
  ));
  return { ok: result.ok, error: result.error, comments: result.items };
}

/** 主仓库 Issue 的一级评论 → RequestComment（只读展示） */
export function commentToRequestComment(c: GhCommentRaw): HelpRequest["comments"][number] {
  const text = (c.body ?? "").trim();
  return {
    id: c.id,
    author: c.user?.login ?? "unknown",
    authorImage: c.user?.avatar_url ?? null,
    text,
    createdAt: new Date(c.created_at).toISOString(),
  };
}

/** 主仓库里全部 `[求助]` Issue（新的在前） */
export async function listGithubRequests(): Promise<{ ok: boolean; error?: string; requests: HelpRequest[] }> {
  const res = await fetchMainRepoIssues();
  const requests = res.issues.map((i) => issueToRequest(i));
  requests.sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
  return { ok: res.ok, error: res.error, requests };
}
