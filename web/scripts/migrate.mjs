// 应用 supabase/migrations/*.sql 到 DATABASE_URL 指向的 Postgres（本地 supabase 或云端）。
// 记录在 _migrations 表里，幂等：已应用过的文件跳过。
// 用法：node scripts/migrate.mjs   （会自动读取 .env.local）
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// 轻量读取 .env.local（不引入 dotenv 依赖）
function loadEnv(file) {
  try {
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      if (process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {}
}
loadEnv(path.join(root, ".env.local"));
loadEnv(path.join(root, ".env"));

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const dir = path.join(root, "supabase", "migrations");
const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();

const client = new pg.Client({ connectionString: url });
await client.connect();
await client.query(`create table if not exists _migrations (
  name text primary key,
  applied_at timestamptz not null default now()
)`);

let applied = 0;
for (const f of files) {
  const { rowCount } = await client.query("select 1 from _migrations where name = $1", [f]);
  if (rowCount) continue;
  const sql = readFileSync(path.join(dir, f), "utf8");
  await client.query("begin");
  try {
    await client.query(sql);
    await client.query("insert into _migrations(name) values ($1)", [f]);
    await client.query("commit");
    console.log("applied", f);
    applied++;
  } catch (e) {
    await client.query("rollback");
    console.error("failed", f, e.message);
    await client.end();
    process.exit(1);
  }
}
console.log(applied ? `done: ${applied} migration(s) applied` : "nothing to apply");
await client.end();
