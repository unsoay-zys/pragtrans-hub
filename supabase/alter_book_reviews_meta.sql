-- ============================================================================
-- PragTrans Hub — 书评元数据扩展（书评选刊与投稿雷达）
-- ----------------------------------------------------------------------------
-- 执行位置：Supabase Dashboard → SQL Editor → New query → 粘贴运行
--
-- 书评实际存储表为 public.book_reviews（与 articles 完全独立），
-- 本脚本为其补齐 volume / issue / is_cn_author 三个字段，供 OpenAlex 抓取与
-- 回填脚本写入。幂等，可重复执行。
-- ============================================================================

alter table public.book_reviews
  add column if not exists volume text;

alter table public.book_reviews
  add column if not exists issue text;

alter table public.book_reviews
  add column if not exists is_cn_author boolean not null default false;

create index if not exists idx_reviews_cn on public.book_reviews (is_cn_author);

-- 核验：三条新列应出现在结果中
-- select column_name, data_type
-- from information_schema.columns
-- where table_schema = 'public' and table_name = 'book_reviews'
-- order by ordinal_position;
