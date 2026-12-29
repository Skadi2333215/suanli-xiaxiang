import { getPool } from "./db";

/**
 * 取当前登录用户（Better Auth user.id）在 GitHub OAuth 登录时存的 access token。
 * Better Auth 的 GitHub 回调会把 accessToken 写进 account 表（providerId = 'github'）。
 * 本地 dev 模拟账号没有这条 account 记录 → 返回 null，调用方把它当作「没有 GitHub 授权」。
 */
export async function getGitHubAccessToken(userId: string): Promise<string | null> {
  try {
    const r = await getPool().query<{ accessToken: string | null }>(
      `select "accessToken" from account where "userId" = $1 and "providerId" = 'github' order by "updatedAt" desc limit 1`,
      [userId],
    );
    return r.rows[0]?.accessToken ?? null;
  } catch {
    return null;
  }
}
