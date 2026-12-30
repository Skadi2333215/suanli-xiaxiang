"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { STATUS_LABEL, STATUS_TRANSITIONS, type HelpRequest, type RequestStatus } from "@/lib/types";
import { parseIssueUrl, parseProject } from "@/lib/validation";
import { Avatar, Icon } from "./Icon";
import { timeAgo } from "./time";
import { UiProvider, useUi } from "./ui";

type Route = { page: "home" | "mine" | "new" } | { page: "detail"; id: number };

function parseHash(hash: string): Route {
  const h = hash.replace(/^#/, "");
  const m = h.match(/^a\/(\d+)$/);
  if (m) return { page: "detail", id: Number(m[1]) };
  if (h === "new" || h === "mine" || h === "home") return { page: h };
  return { page: "home" };
}

function loginOf(user: { name?: string | null; email?: string | null; githubLogin?: string | null } | null | undefined): string {
  if (!user) return "";
  return (user.githubLogin || user.name || (user.email ?? "").split("@")[0] || "").toLowerCase();
}

interface Config {
  githubOAuth: boolean;
  devLogin: boolean;
}

/** 算力下乡原项目（小白龙 Mars 发起）。「算力下乡」这个名字、规则和求助帖都以它为主。 */
const UPSTREAM_REPO = "https://github.com/wanhenger/suanli-xiaxiang";
/** 本站（线上求助墙）的源码仓库，服务上面的原项目。 */
const SOURCE_REPO = "https://github.com/kindredzhang/suanli-gongshe";

export function AppClient() {
  return (
    <UiProvider>
      <App />
    </UiProvider>
  );
}

function App() {
  const { toast, confirm } = useUi();
  const { data: session, isPending, refetch } = authClient.useSession();
  const [config, setConfig] = useState<Config>({ githubOAuth: false, devLogin: false });
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [route, setRoute] = useState<Route>({ page: "home" });
  const [filter, setFilter] = useState<"all" | RequestStatus>("all");
  const [menuOpen, setMenuOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // 路由同步
  useEffect(() => {
    const sync = () => setRoute(parseHash(window.location.hash));
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  const go = useCallback((target: string, replace = false) => {
    const next = "#'" + target;
    void next;
    const hash = "#" + target;
    if (window.location.hash === hash) {
      setRoute(parseHash(hash));
      return;
    }
    if (replace) history.replaceState(null, "", hash);
    else history.pushState(null, "", hash);
    setRoute(parseHash(hash));
    window.scrollTo(0, 0);
  }, []);

  // 配置 + 列表加载
  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((c: Config) => setConfig(c))
      .catch(() => {});
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/requests", { cache: "no-store" });
      const j = await r.json();
      if (Array.isArray(j.requests)) setRequests(j.requests);
    } catch {
      /* ignore */
    } finally {
      setLoaded(true);
    }
  }, []);

  const user = session?.user ?? null;
  const myLogin = loginOf(user as Parameters<typeof loginOf>[0]);

  // ── 登录（设计稿的 login(next, reason)） ──────────────────────────────
  const login = useCallback(
    (next?: () => void, reason = "登录后即可登记求助、参与评论。") => {
      if (user) {
        next?.();
        return;
      }
      if (config.githubOAuth) {
        void authClient.signIn.social({ provider: "github", callbackURL: window.location.href });
        return;
      }
      if (config.devLogin) {
        void confirm({
          title: "登录算力下乡",
          message: `${reason}<br>本地开发模式：使用模拟账号 <strong>linyan</strong> 登录（未配置 GitHub OAuth）。`,
          label: "用 GitHub 登录",
          github: true,
        }).then((ok) => {
          if (!ok) return;
          window.location.href = `/api/dev/login?login=linyan&next=${encodeURIComponent(window.location.pathname + window.location.hash)}`;
        });
        return;
      }
      toast("尚未配置 GitHub 登录（缺少 GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET）。");
    },
    [user, config, confirm, toast],
  );

  const logout = useCallback(async () => {
    await authClient.signOut();
    await refetch();
    setMenuOpen(false);
    toast("已退出登录");
  }, [refetch, toast]);

  const detail = route.page === "detail" ? requests.find((r) => r.id === route.id) ?? null : null;

  // 直接访问不存在的详情 → 回首页
  useEffect(() => {
    if (route.page === "detail" && loaded && !detail) go("home", true);
  }, [route, loaded, detail, go]);

  const visible = useMemo(() => {
    return requests.filter((r) => {
      if (route.page === "mine" && r.authorId !== (user as { id?: string } | null)?.id) return false;
      return filter === "all" || r.status === filter;
    });
  }, [requests, route.page, filter, user]);

  const activeNav: "home" | "new" | "mine" = route.page === "detail" ? "home" : route.page;

  return (
    <>
      <header className="topbar">
        <div className="header wrap">
          <a className="brand" href="#home" onClick={(e) => { e.preventDefault(); go("home"); }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo.svg" width="36" height="36" alt="" />
            算力下乡
          </a>
          <nav className="nav" aria-label="主导航">
            <a href="#home" aria-current={activeNav === "home" ? "page" : undefined} onClick={(e) => { e.preventDefault(); go("home"); }}>
              求助墙
            </a>
            <a href="#new" aria-current={activeNav === "new" ? "page" : undefined} onClick={(e) => { e.preventDefault(); go("new"); }}>
              登记求助
            </a>
            <a
              href="#mine"
              aria-current={activeNav === "mine" ? "page" : undefined}
              onClick={(e) => {
                e.preventDefault();
                if (!user) {
                  login(() => go("mine"), "请先登录 GitHub，查看你的登记。");
                  return;
                }
                go("mine");
              }}
            >
              我的登记
            </a>
          </nav>
          <div className="user" id="user">
            {user ? (
              <>
                <button
                  className="account"
                  type="button"
                  id="account"
                  aria-controls="user-menu"
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((v) => !v)}
                >
                  <Avatar login={myLogin} image={(user as { image?: string | null }).image} size={32} />
                  {myLogin}
                  <Icon name="chevron" size={16} />
                </button>
                {menuOpen ? (
                  <div className="user-menu" id="user-menu">
                    <a
                      className="menu-item"
                      href="#mine"
                      onClick={(e) => {
                        e.preventDefault();
                        setMenuOpen(false);
                        go("mine");
                      }}
                    >
                      <Icon name="repo" />
                      我的登记
                    </a>
                    <button type="button" className="menu-item" id="logout" onClick={() => void logout()}>
                      <Icon name="exit" />
                      退出登录
                    </button>
                  </div>
                ) : null}
              </>
            ) : (
              <button
                className="btn github"
                id="login"
                type="button"
                disabled={isPending}
                onClick={() => login()}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/github.svg" alt="" width="20" height="20" />
                用 GitHub 登录
              </button>
            )}
          </div>
        </div>
      </header>

      <main>
        {route.page === "home" || route.page === "mine" ? (
          <div id="home">
            {route.page === "home" ? (
              <section className="hero" id="hero" aria-labelledby="slogan">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="meadow" src="/images/meadow.png" width="480" height="108" alt="" />
                <div className="hero-inner wrap">
                  <div className="hero-copy">
                    <h1 id="slogan" tabIndex={-1}>
                      显卡不摸鱼，<span>算力来串门。</span>
                    </h1>
                    <p>
                      算力下乡 · 赛博扶贫 —— 把闲着的算力、时间和经验，用在真实的开发问题上。
                    </p>
                    <div className="hero-actions">
                      <a className="btn primary" href="#new" onClick={(e) => { e.preventDefault(); go("new"); }}>
                        <Icon name="plus" size={18} />
                        登记求助
                      </a>
                      <button
                        type="button"
                        className="btn secondary"
                        onClick={() => document.getElementById("wall-title")?.scrollIntoView({ behavior: "smooth" })}
                      >
                        看看谁在求助
                        <Icon name="down" size={18} />
                      </button>
                    </div>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="gpu" src="/images/gpu.png" alt="一张带着爱心来串门的像素显卡" width="190" height="108" />
                </div>
              </section>
            ) : null}

            <section className="wall wrap" id="wall" aria-labelledby="wall-title">
              <div className="wall-header">
                <h2 id="wall-title" tabIndex={-1}>
                  {route.page === "mine" ? "我的登记" : "求助墙"}
                </h2>
                <div className="filters" role="group" aria-label="按状态筛选">
                  {(["all", "open", "paired", "solved"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      className="filter"
                      aria-pressed={filter === f}
                      onClick={() => setFilter(f)}
                    >
                      {f === "all" ? "全部" : STATUS_LABEL[f]}
                    </button>
                  ))}
                </div>
                <a className="btn outline" href="#new" onClick={(e) => { e.preventDefault(); go("new"); }}>
                  <Icon name="plus" size={18} />
                  登记求助
                </a>
              </div>

              {visible.length > 0 ? (
                <div className="cards od-grid" id="cards">
                  {visible.map((item) => (
                    <article className="card" key={item.id}>
                      <div className="card-top od-row">
                        <h3 className="repo">
                          <Icon name="repo" size={19} />
                          <a
                            className="repo-link"
                            href={`#a/${item.id}`}
                            onClick={(e) => { e.preventDefault(); go(`a/${item.id}`); }}
                          >
                            <span className="od-truncate">{item.repo}</span>
                          </a>
                        </h3>
                        <span className={`status ${item.status}`}>{STATUS_LABEL[item.status]}</span>
                      </div>
                      <p className="request od-clamp-2">{item.summary}</p>
                      <div className="card-foot">
                        <span className="by">
                          <Avatar login={item.author} image={item.authorImage} />
                          <span className="od-truncate">{item.author}</span>
                        </span>
                        {item.issueUrl ? (
                          <a
                            className="issue-link"
                            href={item.issueUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`在 GitHub 打开 ${item.repo} 的 Issue`}
                          >
                            看 issue
                            <Icon name="external" size={16} />
                          </a>
                        ) : (
                          <span className="issue-none">无 issue</span>
                        )}
                        <span className="divider" aria-hidden="true" />
                        <a
                          className="comments-link"
                          href={`#a/${item.id}`}
                          aria-label={`查看 ${item.repo} 的 ${item.comments.length} 条评论`}
                          onClick={(e) => { e.preventDefault(); go(`a/${item.id}`); }}
                        >
                          <Icon name="comment" size={17} />
                          {item.comments.length}
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="panel empty" id="no-results">
                  <p>{route.page === "mine" ? "你还没有登记过求助。" : "这个状态下还没有登记。"}</p>
                  {filter !== "all" ? (
                    <button type="button" className="text-link" onClick={() => setFilter("all")}>
                      查看全部
                    </button>
                  ) : null}
                </div>
              )}
            </section>

            {route.page === "home" ? (
              <section className="wrap source" id="source" aria-labelledby="source-title">
                <div className="panel source-card">
                  <div className="source-mark" aria-hidden="true">
                    <Icon name="star" size={26} />
                  </div>
                  <div className="source-copy">
                    <h2 id="source-title">
                      算力下乡 · 赛博扶贫
                      <span>把闲着的算力、时间和经验，用在真实的开发问题上。</span>
                    </h2>
                    <p className="source-line">
                      <span className="source-tag">原项目</span>
                      <a
                        className="source-repo"
                        href={UPSTREAM_REPO}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        wanhenger/suanli-xiaxiang
                        <Icon name="external" size={15} />
                      </a>
                      <span className="source-desc">小白龙 Mars 发起 · 求助 / 贡献都在这里</span>
                    </p>
                    <p className="source-line">
                      <span className="source-tag secondary">本站</span>
                      <a
                        className="source-repo"
                        href={SOURCE_REPO}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        kindredzhang/suanli-gongshe
                        <Icon name="external" size={15} />
                      </a>
                      <span className="source-desc">算力下乡的线上求助墙 · 开源</span>
                    </p>
                  </div>
                  <a
                    className="btn star"
                    href={UPSTREAM_REPO}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="去 GitHub 给算力下乡原项目 wanhenger/suanli-xiaxiang 点个 Star"
                  >
                    <img src="/images/github.svg" alt="" width="18" height="18" />
                    <Icon name="star" size={16} />
                    给原项目求 Star
                  </a>
                </div>
              </section>
            ) : null}
          </div>
        ) : null}

        {route.page === "new" ? (
          <NewForm
            user={user}
            login={login}
            onCreated={async (req) => {
              setRequests((prev) => [req, ...prev.filter((x) => x.id !== req.id)]);
              go("home");
              toast("已登记求助，项目已置顶显示");
              await refresh();
            }}
          />
        ) : null}

        {route.page === "detail" && detail ? (
          <Detail
            item={detail}
            user={user}
            onBack={() => go("home")}
            onLogin={login}
            onChanged={(updated) => {
              setRequests((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
            }}
            onToast={toast}
            onConfirm={confirm}
          />
        ) : null}
      </main>

      <noscript>请启用 JavaScript，以便查看求助、登记和发表评论。</noscript>
    </>
  );
}

/* ────────────────────────────── 登记求助表单 ─────────────────────────────── */

interface GhRepo {
  fullName: string;
  description: string | null;
  private: boolean;
}
interface GhIssue {
  number: number;
  title: string;
  htmlUrl: string;
  repo: string;
}

function NewForm({
  user,
  login,
  onCreated,
}: {
  user: { id?: string } | null;
  login: (next?: () => void, reason?: string) => void;
  onCreated: (req: HelpRequest) => void | Promise<void>;
}) {
  const [repo, setRepo] = useState("");
  const [issue, setIssue] = useState("");
  const [summary, setSummary] = useState("");
  const [errors, setErrors] = useState<{ repo?: string; issue?: string; summary?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  // GitHub 直连：我的仓库 / 仓库 issues
  const [repos, setRepos] = useState<GhRepo[]>([]);
  const [issues, setIssues] = useState<GhIssue[]>([]);
  const [ghHint, setGhHint] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    fetch("/api/github/repos")
      .then((r) => r.json())
      .then((j: { repos?: GhRepo[]; error?: string }) => {
        if (j.repos?.length) setRepos(j.repos);
        if (j.error === "NO_GITHUB_TOKEN") setGhHint("当前登录不是 GitHub 账号，仓库/Issue 列表需要手动填写（或重新用 GitHub 登录）。");
      })
      .catch(() => {});
  }, [user]);

  // 仓库变了 → 拉它的 open issues
  useEffect(() => {
    const p = parseProject(repo);
    const [owner, name] = p.split("/");
    if (!owner || !name) {
      setIssues([]);
      return;
    }
    let cancelled = false;
    fetch(`/api/github/issues?repo=${encodeURIComponent(`${owner}/${name}`)}`)
      .then((r) => r.json())
      .then((j: { issues?: GhIssue[] }) => {
        if (!cancelled && Array.isArray(j.issues)) setIssues(j.issues);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [repo]);

  const validate = () => {
    const errs: typeof errors = {};
    const p = parseProject(repo);
    if (!p) errs.repo = "请输入 GitHub 仓库名或地址。";
    // issue 选填：留空直接通过；填了才校验格式与归属
    const rawIssue = issue.trim();
    if (rawIssue) {
      const iu = parseIssueUrl(rawIssue);
      if (!iu) errs.issue = "请粘贴以 /issues/编号 结尾的 GitHub 链接。";
      else if (p) {
        const expected = p.includes("/") ? iu.repo : iu.repo.split("/")[0];
        if (p.toLowerCase() !== expected.toLowerCase()) errs.issue = "请选择或粘贴该项目的 Issue 链接。";
      }
    }
    if (!summary.trim() || [...summary].length > 120) errs.summary = "请用 1 至 120 个字说明诉求。";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submit = async () => {
    if (submitting) return;
    if (!validate()) return;
    if (!user) {
      login(() => void submit(), "登记求助需要先登录 GitHub，登录后将提交这条登记。");
      return;
    }
    setSubmitting(true);
    try {
      const r = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo, issue, summary }),
      });
      const j = await r.json();
      if (r.status === 401) {
        login();
        return;
      }
      if (!r.ok) {
        if (j.errors) setErrors(j.errors);
        else alert(j.message ?? "提交失败，请稍后重试。");
        return;
      }
      await onCreated(j.request as HelpRequest);
    } catch {
      alert("网络错误，请稍后重试。");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="wrap subpage registration" id="new" aria-labelledby="new-heading">
      <a className="back" href="#home" onClick={(e) => { e.preventDefault(); history.back(); }}>
        <Icon name="back" />
        返回求助墙
      </a>
      <div className="panel sheet">
        <h1 className="page-heading" id="new-heading" tabIndex={-1}>
          登记求助
        </h1>
        <p className="hint intro">用一句话说清想请人帮什么忙。有 GitHub Issue 就贴上链接（环境、日志、验收细节写在那边）；没有也可以直接登记。</p>
        <form
          id="register"
          className="od-stack"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          {[errors.repo, errors.issue, errors.summary].filter(Boolean).length >= 2 ? (
            <div id="errors" role="alert">
              请检查以下内容：
              {errors.repo ? <button type="button" onClick={() => document.getElementById("repo")?.focus()}>仓库</button> : null}
              {errors.issue ? <button type="button" onClick={() => document.getElementById("issue")?.focus()}>Issue 链接</button> : null}
              {errors.summary ? <button type="button" onClick={() => document.getElementById("summary")?.focus()}>诉求</button> : null}
            </div>
          ) : null}

          <div className="od-field">
            <div className="label-row">
              <label htmlFor="repo">
                GitHub 仓库或地址 <b>*</b>
              </label>
              {repos.length > 0 ? (
                <select
                  className="pick"
                  aria-label="从我的仓库选择"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setRepo(e.target.value);
                  }}
                >
                  <option value="">从我的仓库选择</option>
                  {repos.map((r) => (
                    <option key={r.fullName} value={r.fullName}>
                      {r.fullName}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>
            <input
              type="text"
              required
              autoComplete="off"
              spellCheck={false}
              autoCapitalize="none"
              id="repo"
              placeholder="owner/repo 或 https://github.com/owner/repo"
              aria-invalid={errors.repo ? true : undefined}
              aria-describedby="repo-error"
              value={repo}
              onChange={(e) => {
                setRepo(e.target.value);
                if (errors.repo) setErrors((x) => ({ ...x, repo: undefined }));
              }}
              onBlur={() => {
                if (!parseProject(repo) && repo.trim()) setErrors((x) => ({ ...x, repo: "请输入 GitHub 仓库名或地址。" }));
              }}
            />
            {errors.repo ? (
              <p className="error" id="repo-error">
                {errors.repo}
              </p>
            ) : null}
          </div>

          <div className="od-field">
            <div className="label-row">
              <label htmlFor="issue">
                GitHub Issue 链接 <span className="optional">选填</span>
              </label>
              {issues.length > 0 ? (
                <select
                  className="pick"
                  aria-label="选择该仓库的 Issue"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setIssue(e.target.value);
                  }}
                >
                  <option value="">选择该仓库的 Issue</option>
                  {issues.map((it) => (
                    <option key={it.number} value={it.htmlUrl}>
                      #{it.number} {it.title.slice(0, 36)}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>
            <input
              id="issue"
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              placeholder="https://github.com/owner/repo/issues/123（选填）"
              aria-invalid={errors.issue ? true : undefined}
              aria-describedby="issue-error issue-help"
              value={issue}
              onChange={(e) => {
                setIssue(e.target.value);
                if (errors.issue) setErrors((x) => ({ ...x, issue: undefined }));
              }}
            />
            {errors.issue ? (
              <p className="error" id="issue-error">
                {errors.issue}
              </p>
            ) : null}
            <p className="hint" id="issue-help">
              有对应的 GitHub Issue 就贴上链接（细节写在那边）；只是泛泛的求助、代码审视或需求讨论，可以留空。
            </p>
            {ghHint ? <p className="hint">{ghHint}</p> : null}
          </div>

          <div className="od-field">
            <div className="label-row">
              <label htmlFor="summary">
                一句话诉求 <b>*</b>
              </label>
              <span className="hint counter" id="count">
                {[...summary].length} / 120
              </span>
            </div>
            <textarea
              id="summary"
              rows={3}
              maxLength={120}
              required
              placeholder="例如：这个模块的登录回调偶尔 500，想请人帮忙看看；或者想请人帮忙做一次代码审视。"
              aria-invalid={errors.summary ? true : undefined}
              aria-describedby="summary-error count"
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                if (errors.summary) setErrors((x) => ({ ...x, summary: undefined }));
              }}
            />
            {errors.summary ? (
              <p className="error" id="summary-error">
                {errors.summary}
              </p>
            ) : null}
          </div>

          <div className="form-end">
            <a href="#home" className="btn secondary" onClick={(e) => { e.preventDefault(); history.back(); }}>
              取消
            </a>
            <button className="btn primary" type="submit" id="submit-request" disabled={submitting}>
              {submitting ? "提交中…" : "登记求助"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

/* ────────────────────────────── 详情 + 评论区 ────────────────────────────── */

function Detail({
  item,
  user,
  onBack,
  onLogin,
  onChanged,
  onToast,
  onConfirm,
}: {
  item: HelpRequest;
  user: { id?: string } | null;
  onBack: () => void;
  onLogin: (next?: () => void, reason?: string) => void;
  onChanged: (r: HelpRequest) => void;
  onToast: (m: string) => void;
  onConfirm: (o: { title: string; message: string; label: string; danger?: boolean }) => Promise<boolean>;
}) {
  const isAuthor = !!user && (user as { id?: string }).id === item.authorId;
  const myLogin = loginOf(user as Parameters<typeof loginOf>[0]);
  const [text, setText] = useState("");
  const [commentErr, setCommentErr] = useState(false);
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const patchStatus = async (status: RequestStatus) => {
    const r = await fetch(`/api/requests/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const j = await r.json();
    if (!r.ok) {
      onToast(j.message ?? "状态更新失败");
      return;
    }
    onChanged(j.request as HelpRequest);
    onToast(`状态已更新为「${STATUS_LABEL[status]}」`);
  };

  const setStatus = async (key: RequestStatus) => {
    if (!isAuthor || !STATUS_TRANSITIONS[item.status].includes(key)) return;
    if (key === "closed") {
      const ok = await onConfirm({
        title: "撤回这条求助？",
        message: "撤回后将停止求援，已有的登记和评论会保留。此操作无法撤销。",
        label: "确认撤回",
        danger: true,
      });
      if (!ok) return;
    }
    await patchStatus(key);
  };

  const post = async () => {
    const t = text.trim();
    if (!user) {
      onLogin(() => {
        if (t) setTimeout(() => document.getElementById("post")?.click(), 300);
      }, t ? "请先登录 GitHub，登录后将发表这条评论。" : "发表评论前请登录 GitHub。");
      return;
    }
    if (!t) {
      setCommentErr(true);
      document.getElementById("comment")?.focus();
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const r = await fetch(`/api/requests/${item.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: t }),
      });
      const j = await r.json();
      if (!r.ok) {
        if (r.status === 401) onLogin();
        else onToast(j.message ?? "评论失败");
        return;
      }
      const comment = j.comment as HelpRequest["comments"][number];
      onChanged({ ...item, comments: [...item.comments, comment] });
      setText("");
      onToast("评论已发表");
      setTimeout(() => endRef.current?.scrollIntoView({ block: "nearest" }), 50);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="wrap subpage" id="detail" aria-label="求助详情">
      <a
        className="back"
        href="#home"
        onClick={(e) => {
          e.preventDefault();
          onBack();
        }}
      >
        <Icon name="back" />
        返回求助墙
      </a>
      <article className="panel sheet">
        <div className="od-row-top card-top">
          <h1 className="page-heading" id="detail-title" tabIndex={-1}>
            {item.repo}
          </h1>
          <span className={`status ${item.status}`}>{STATUS_LABEL[item.status]}</span>
        </div>
        <div className="od-cluster posted">
          <Avatar login={item.author} image={item.authorImage} />
          <strong>{item.author}</strong>
          <time dateTime={item.createdAt} title={new Date(item.createdAt).toLocaleString("zh-CN")}>
            {timeAgo(item.createdAt).text}
          </time>
        </div>
        <p className="description">{item.summary}</p>
        {item.issueUrl ? (
          <div className="issue-strip od-row">
            <Icon name="issue" />
            <span>GitHub Issue #{item.issueNumber}</span>
            <a
              className="issue-link"
              href={item.issueUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`在 GitHub 打开 ${item.repo} 的 Issue`}
            >
              看 issue
              <Icon name="external" size={16} />
            </a>
          </div>
        ) : null}
        {isAuthor && STATUS_TRANSITIONS[item.status].length > 0 ? (
          <div className="status-actions od-cluster">
            <strong>更新状态</strong>
            {STATUS_TRANSITIONS[item.status].map((key) => (
              <button
                key={key}
                className={`btn ${key === "closed" ? "withdraw" : "outline"}`}
                type="button"
                data-status={key}
                onClick={() => void setStatus(key)}
              >
                {key === "closed" ? "撤回求助" : "标记为" + STATUS_LABEL[key]}
              </button>
            ))}
          </div>
        ) : null}
      </article>

      <section className="panel sheet conversation">
        <h2 id="discussion" tabIndex={-1}>
          评论 <span>{item.comments.length}</span>
        </h2>
        <ul className="replies">
          {item.comments.map((c) => {
            const ta = timeAgo(c.createdAt);
            return (
              <li className="od-row-top reply" key={c.id}>
                <Avatar login={c.author} image={c.authorImage} size={36} />
                <div className="od-fill">
                  <div className="od-cluster">
                    <strong>{c.author}</strong>
                    {c.author === item.author ? <span className="author">作者</span> : null}
                    <time dateTime={ta.iso} title={ta.title}>
                      {ta.text}
                    </time>
                  </div>
                  <p>{c.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <div ref={endRef} />
        <div className="od-stack compose">
          <label htmlFor="comment">发表评论</label>
          <textarea
            id="comment"
            rows={3}
            aria-describedby="comment-error"
            aria-invalid={commentErr ? true : undefined}
            placeholder="可以提供什么帮助？在这里和求助者聊聊。"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setCommentErr(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                void post();
              }
            }}
          />
          {commentErr ? (
            <p className="error" id="comment-error">
              请输入评论内容。
            </p>
          ) : null}
          <div className="od-cluster send">
            {user ? (
              <span className="by">
                <Avatar login={myLogin} image={(user as { image?: string | null }).image} size={24} />
                {myLogin}
              </span>
            ) : (
              <button
                type="button"
                className="text-link"
                onClick={() => onLogin(() => document.getElementById("comment")?.focus(), "发表评论前请登录 GitHub。")}
              >
                请先登录 GitHub
              </button>
            )}
            <button type="button" className="btn primary" id="post" disabled={busy} onClick={() => void post()}>
              发表评论
            </button>
          </div>
        </div>
      </section>
    </section>
  );
}
