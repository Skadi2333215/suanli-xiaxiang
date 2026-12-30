import { getPool } from "./db";
import { STATUS_TRANSITIONS, type HelpRequest, type RequestComment, type RequestStatus } from "./types";

interface RequestRow {
  id: string;
  repo: string;
  issue_url: string | null;
  issue_number: string | null;
  summary: string;
  status: RequestStatus;
  author_id: string;
  author_login: string;
  author_image: string | null;
  created_at: string;
}

interface CommentRow {
  id: string;
  request_id: string;
  author_login: string;
  author_image: string | null;
  text: string;
  created_at: string;
}

function toRequest(r: RequestRow, comments: RequestComment[]): HelpRequest {
  return {
    id: Number(r.id),
    repo: r.repo,
    issueUrl: r.issue_url,
    issueNumber: r.issue_number,
    summary: r.summary,
    status: r.status,
    authorId: r.author_id,
    author: r.author_login,
    authorImage: r.author_image,
    createdAt: new Date(r.created_at).toISOString(),
    comments,
  };
}

function toComment(c: CommentRow): RequestComment {
  return {
    id: Number(c.id),
    author: c.author_login,
    authorImage: c.author_image,
    text: c.text,
    createdAt: new Date(c.created_at).toISOString(),
  };
}

/** 全部求助（带评论），新的在前 */
export async function listRequests(): Promise<HelpRequest[]> {
  const pool = getPool();
  const [rs, cs] = await Promise.all([
    pool.query<RequestRow>("select * from requests order by created_at desc, id desc"),
    pool.query<CommentRow>("select * from comments order by created_at asc, id asc"),
  ]);
  const byRequest = new Map<string, RequestComment[]>();
  for (const c of cs.rows) {
    const list = byRequest.get(c.request_id) ?? [];
    list.push(toComment(c));
    byRequest.set(c.request_id, list);
  }
  return rs.rows.map((r) => toRequest(r, byRequest.get(r.id) ?? []));
}

export async function getRequest(id: number): Promise<HelpRequest | null> {
  const pool = getPool();
  const r = await pool.query<RequestRow>("select * from requests where id = $1", [id]);
  if (r.rowCount === 0) return null;
  const cs = await pool.query<CommentRow>(
    "select * from comments where request_id = $1 order by created_at asc, id asc",
    [id],
  );
  return toRequest(r.rows[0], cs.rows.map(toComment));
}

export interface CreateRequestInput {
  repo: string;
  issueUrl: string | null;
  issueNumber: string | null;
  summary: string;
  authorId: string;
  authorLogin: string;
  authorImage: string | null;
}

export async function createRequest(input: CreateRequestInput): Promise<HelpRequest> {
  const pool = getPool();
  const r = await pool.query<RequestRow>(
    `insert into requests (repo, issue_url, issue_number, summary, author_id, author_login, author_image)
     values ($1, $2, $3, $4, $5, $6, $7)
     returning *`,
    [input.repo, input.issueUrl, input.issueNumber, input.summary, input.authorId, input.authorLogin, input.authorImage],
  );
  return toRequest(r.rows[0], []);
}

export async function addComment(input: {
  requestId: number;
  authorId: string;
  authorLogin: string;
  authorImage: string | null;
  text: string;
}): Promise<RequestComment> {
  const pool = getPool();
  const r = await pool.query<CommentRow>(
    `insert into comments (request_id, author_id, author_login, author_image, text)
     values ($1, $2, $3, $4, $5)
     returning *`,
    [input.requestId, input.authorId, input.authorLogin, input.authorImage, input.text],
  );
  return toComment(r.rows[0]);
}

/**
 * 改状态。只有作者能改，且只能走 STATUS_TRANSITIONS 里允许的流转。
 * 返回更新后的请求；不合法返回 { error }。
 */
export async function setRequestStatus(
  id: number,
  newStatus: RequestStatus,
  actorId: string,
): Promise<{ request: HelpRequest } | { error: "not_found" | "forbidden" | "invalid_transition" }> {
  const pool = getPool();
  const cur = await pool.query<RequestRow>("select * from requests where id = $1", [id]);
  if (cur.rowCount === 0) return { error: "not_found" };
  const row = cur.rows[0];
  if (row.author_id !== actorId) return { error: "forbidden" };
  if (!STATUS_TRANSITIONS[row.status].includes(newStatus)) return { error: "invalid_transition" };
  const upd = await pool.query<RequestRow>(
    "update requests set status = $2, updated_at = now() where id = $1 returning *",
    [id, newStatus],
  );
  const req = await getRequest(id);
  if (!req) return { error: "not_found" };
  void upd;
  return { request: req };
}
