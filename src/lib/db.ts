import { Pool } from "pg";

/**
 * 一个全局的 pg 连接池。
 * Next.js dev 模式会热重载模块，用 globalThis 缓存避免重复建池。
 *
 * 部署在 Vercel（serverless）时：
 * - 必须用 Supabase 的 transaction pooler（端口 6543）。session pooler（5432）每台机器
 *   pool_size 只有 15，lambda 实例会被冻结、连接不会及时释放 → EMAXCONNSESSION
 *   "max clients reached in session mode"（2026-12-29 实测踩过）。
 * - 每个 lambda 实例只留 1 条连接，并且允许空闲时退出，避免 instance 被复用时占着连接。
 */
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

const globalForPool = globalThis as unknown as { __suanliPool?: Pool };

export function getPool(): Pool {
  if (!globalForPool.__suanliPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not set");
    globalForPool.__suanliPool = new Pool({
      connectionString,
      max: isServerless ? 1 : 5,
      idleTimeoutMillis: isServerless ? 10_000 : 30_000,
      allowExitOnIdle: true,
      connectionTimeoutMillis: 15_000,
    });
  }
  return globalForPool.__suanliPool;
}
