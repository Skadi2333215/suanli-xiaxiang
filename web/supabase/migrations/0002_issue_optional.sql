-- issue 改为选填：issue_url / issue_number 允许为 NULL。
-- 注意：issue_url 上的 unique 约束（列级 unique 建的唯一索引）在 Postgres 里
-- 允许多个 NULL 并存，所以「没附 issue 的登记」可以有多条，不需要动索引。
alter table requests alter column issue_url drop not null;
alter table requests alter column issue_number drop not null;
