/**
 * 校验规则与设计稿 assets/app.js 保持一致：
 * - repo 接受 owner/repo、仓库 URL、个人主页 URL（GitHub）
 * - issue 必须是 github.com/<owner>/<repo>/issues/<number>，且归属与 repo 一致
 * - summary 1~120 字
 */

/** 把用户输入的仓库地址归一化成 owner/repo 或 owner；非法返回 "" */
export function parseProject(raw: string): string {
  const value = String(raw ?? "").trim();
  const name = value
    .replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i, "")
    .replace(/\/$/, "")
    .replace(/\.git$/i, "");
  if (!/^[a-z\d][a-z\d-]{0,38}(?:\/(?!\.{1,2}$)[\w.-]{1,100})?$/i.test(name)) return "";
  return name;
}

export interface ParsedIssue {
  repo: string;
  url: string;
  number: string;
}

export function parseIssueUrl(raw: string): ParsedIssue | null {
  const m = String(raw ?? "")
    .trim()
    .match(
      /^https?:\/\/(?:www\.)?github\.com\/([\w-]+\/(?!\.{1,2}\/)[\w.-]+)\/issues\/([1-9]\d*)\/?(?:[?#].*)?$/i,
    );
  if (!m) return null;
  return { repo: m[1], url: `https://github.com/${m[1]}/issues/${m[2]}`, number: m[2] };
}

export interface NewRequestInput {
  repo: string;
  issue: string;
  summary: string;
}

export type FieldErrors = Partial<Record<keyof NewRequestInput, string>>;

export function validateNewRequest(input: NewRequestInput): {
  ok: boolean;
  errors: FieldErrors;
  normalized?: { repo: string; issueUrl: string; issueNumber: string; summary: string };
} {
  const errors: FieldErrors = {};
  const repo = parseProject(input.repo);
  if (!repo) errors.repo = "请输入 GitHub 仓库名或地址。";

  const issue = parseIssueUrl(input.issue);
  if (!input.issue.trim()) errors.issue = "请填写必填的 GitHub Issue 链接。";
  else if (!issue) errors.issue = "请粘贴以 /issues/编号 结尾的 GitHub 链接。";
  else if (repo) {
    const expected = repo.includes("/") ? issue.repo : issue.repo.split("/")[0];
    if (repo.toLowerCase() !== expected.toLowerCase()) {
      errors.issue = "请选择或粘贴该项目的 Issue 链接。";
    }
  }

  const summary = input.summary.trim();
  if (!summary || [...summary].length > 120) errors.summary = "请用 1 至 120 个字说明诉求。";

  if (Object.keys(errors).length === 0 && issue) {
    return {
      ok: true,
      errors,
      normalized: { repo: issue.repo, issueUrl: issue.url, issueNumber: issue.number, summary },
    };
  }
  return { ok: false, errors };
}
