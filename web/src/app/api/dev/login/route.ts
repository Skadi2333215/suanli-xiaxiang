import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * 仅本地开发用的「模拟 GitHub 登录」。
 * 本地没有 GitHub OAuth App 凭据时，用 ?login=<githubLogin> 直接建一个 user + session 并写
 * Better Auth 的签名 session cookie，方便端到端验证。
 *
 * 保护：只在 NODE_ENV !== 'production' 且 DEV_LOGIN=1 时生效；生产返回 404。
 * 等到配置了真实 GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET，走 /api/auth/sign-in/social 即可。
 */
export async function GET(req: Request) {
  if (process.env.NODE_ENV === "production" || process.env.DEV_LOGIN !== "1") {
    return new NextResponse("Not Found", { status: 404 });
  }
  const url = new URL(req.url);
  const login = (url.searchParams.get("login") || "linyan").trim().toLowerCase();
  if (!/^[a-z\d](?:[a-z\d-]{0,38})$/.test(login)) {
    return NextResponse.json({ error: "BAD_LOGIN" }, { status: 400 });
  }
  const next = url.searchParams.get("next") || "/";

  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) return NextResponse.json({ error: "NO_SECRET" }, { status: 500 });

  const pool = getPool();
  const email = `${login}@dev.local`;

  // 1) upsert user
  const u = await pool.query<{ id: string }>(
    `insert into "user" (id, name, email, "emailVerified", image, "createdAt", "updatedAt", "githubLogin")
     values ($1, $2, $3, true, null, now(), now(), $2)
     on conflict (email) do update set "updatedAt" = now()
     returning id`,
    [crypto.randomUUID(), login, email],
  );
  const userId = u.rows[0].id;

  // 2) create session
  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000);
  await pool.query(
    `insert into "session" (id, "expiresAt", token, "createdAt", "updatedAt", "ipAddress", "userAgent", "userId")
     values ($1, $2, $3, now(), now(), null, $4, $5)`,
    [crypto.randomUUID(), expiresAt, token, "dev-login", userId],
  );

  // 3) sign cookie the way better-auth/better-call does:
  //    value = `${token}.${base64(hmac-sha256(secret, token))}`
  //    （Next 的 cookies.set 会自己做 URL 编码，这里不要预先 encode，否则会 encode 两次）
  const sig = crypto.createHmac("sha256", secret).update(token).digest("base64");
  const cookieValue = `${token}.${sig}`;

  // 用相对路径的 Location 重定向：dev 用 `-H 0.0.0.0` 启动时 request.url 的 host 是
  // http://0.0.0.0:3100，浏览器加载不了；相对路径会回到当前访问的 host。
  const target = next.startsWith("/") ? next : "/";
  const res = new NextResponse(null, { status: 307, headers: { Location: target } });
  res.cookies.set("better-auth.session_token", cookieValue, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  return res;
}
