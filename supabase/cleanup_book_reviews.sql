-- ============================================================================
-- PragTrans Hub — 书评 / 论文彻底分离（一次性执行脚本）
-- 在 Supabase SQL Editor 中运行一次即可；对应代码改动见 scraper/fetch_papers.py
-- 与 supabase/schema.sql。
--
-- 背景：旧版抓取脚本把书评同时写入了 articles 和 book_reviews 两表。
--       本脚本 (1) 解除 book_reviews 对 articles 的外键依赖，
--             (2) 清理 articles 表中历史混入的书评，不影响 book_reviews 已有数据。
-- ============================================================================

-- ── 0. 可选：先预览将被删除的行数与样例，确认无误再执行第 1、2 步 ──────────
-- select count(*) from public.articles a
-- where (
--   exists (
--     select 1 from public.book_reviews br
--     where br.doi is not null and br.doi = a.doi
--   )
--   or a.title ~* '^\s*(book[- ]reviews?\b|reviewed work\b|review of\b|review( essay)?\s*[:–—-])'
--   or a.title ~* '\bbook[- ]review\s+of\b'
--   or a.title ~* '\breview of the book\b'
-- )
-- and a.title !~* '\b(literature review|systematic review|scoping review|umbrella review|review of (the )?literature|research review)\b';

-- ── 1. 解除 book_reviews 对 articles 的外键依赖 ────────────────────────────
-- article_id 列本身可空（无 NOT NULL），但带有 references articles(id) 外键；
-- 删除该列会连带移除外键约束，使 book_reviews 可完全独立写入。
alter table public.book_reviews
  drop column if exists article_id;

-- ── 2. 清理 articles 表中历史混入的旧书评 ──────────────────────────────────
-- 依据 A：与 book_reviews 中已有书评共享同一 DOI（旧版双写，最精确）
-- 依据 B：标题符合书评特征（与 scraper 的 is_book_review 规则对齐）
-- 排除：明确的学术综述类标题，避免误删正常论文
delete from public.articles a
where (
  exists (
    select 1 from public.book_reviews br
    where br.doi is not null and br.doi = a.doi
  )
  or a.title ~* '^\s*(book[- ]reviews?\b|reviewed work\b|review of\b|review( essay)?\s*[:–—-])'
  or a.title ~* '\bbook[- ]review\s+of\b'
  or a.title ~* '\breview of the book\b'
)
and a.title !~* '\b(literature review|systematic review|scoping review|umbrella review|review of (the )?literature|research review)\b';

-- ── 3. 核验 ────────────────────────────────────────────────────────────────
-- select
--   (select count(*) from public.articles)     as articles_count,
--   (select count(*) from public.book_reviews) as book_reviews_count;
