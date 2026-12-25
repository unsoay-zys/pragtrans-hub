-- ============================================================================
-- PragTrans Hub — Grants 修复（2026-12-26）
-- 症状：service_role 访问报 42501 permission denied for table journals
-- 原因：建表后未显式授权，PostgREST 角色缺少表级权限
-- 用法：在 Supabase SQL Editor 中整体运行一次即可
-- ============================================================================

grant usage on schema public to anon, authenticated, service_role;

grant select on public.journals to anon, authenticated;
grant select on public.articles to anon, authenticated;
grant select on public.book_reviews to anon, authenticated;

-- service_role 需要写权限（scraper UPSERT）
grant select, insert, update, delete on public.journals to service_role;
grant select, insert, update, delete on public.articles to service_role;
grant select, insert, update, delete on public.book_reviews to service_role;

-- 保证以后在 public 下新建的表自动带同样授权
alter default privileges in schema public
  grant select on tables to anon, authenticated;
alter default privileges in schema public
  grant select, insert, update, delete on tables to service_role;
