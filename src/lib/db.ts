import { Pool } from "pg";

/**
 * 一个全局的 pg 连接池。
 * Next.js dev 模式会热重载模块，用 globalThis 缓存避免重复建池。
 */
const globalForPool = globalThis as unknown as { __suanliPool?: Pool };

export function getPool(): Pool {
  if (!globalForPool.__suanliPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not set");
    globalForPool.__suanliPool = new Pool({ connectionString, max: 5 });
  }
  return globalForPool.__suanliPool;
}
