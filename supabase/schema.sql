-- ============================================================================
-- PragTrans Hub — Database Schema
-- Target: Supabase (PostgreSQL 15+)
-- Run order: 1) schema.sql  2) seed_journals.sql
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. journals — 收录期刊配置（25 本，见 seed_journals.sql）
-- ----------------------------------------------------------------------------
create table if not exists public.journals (
  id                    uuid primary key default gen_random_uuid(),
  name                  text not null unique,          -- 期刊全名（用于卡片显示与 OpenAlex 名称比对）
  issn                  text,                          -- 印刷版 ISSN
  eissn                 text,                          -- 电子版 ISSN（如有）
  field                 text not null check (field in ('pragmatics', 'translation', 'both')),
  tier                  text not null check (tier in ('Q1', 'Q2', 'Q3', 'Q4', 'A&HCI', 'ESCI')), -- JCR 分区（2025 JCR / 2026-06 版）；A&HCI/ESCI = 无 JCR 分区
  needs_keyword_filter  boolean not null default false, -- 宽口径期刊：需关键词池二次过滤
  openalex_source_id    text,                          -- 抓取脚本首次运行时自动回填（如 S4210231476）
  publisher             text,
  created_at            timestamptz not null default now()
);

comment on table public.journals is '收录期刊配置表。openalex_source_id 由 scraper 按 ISSN 查 OpenAlex /sources 接口自动回填并校验刊名。';

-- ----------------------------------------------------------------------------
-- 2. articles — 文献主表
-- ----------------------------------------------------------------------------
create table if not exists public.articles (
  id                uuid primary key default gen_random_uuid(),
  doi               text unique,                       -- 可空；有 DOI 则以 DOI 去重
  unique_key        text not null unique,              -- 去重键：DOI 或 OpenAlex ID（兜底）
  openalex_id       text,
  title             text not null,
  abstract          text,                              -- OpenAlex inverted index 还原后的摘要
  authors           jsonb not null default '[]'::jsonb, -- ["First Last", ...]
  journal_id        uuid not null references public.journals(id) on delete restrict,
  publication_date  date,
  fields            text[] not null default '{}',      -- 子集：{'pragmatics','translation'}；两者皆有 → 交叉前沿
  is_featured       boolean not null default false,    -- 本周精读/推荐：当前阶段在 Supabase 后台手动勾选
  source_type       text not null default 'openalex' check (source_type in ('openalex', 'linguist_list')),
  url               text,                              -- 落地页（DOI 或 OpenAlex 提供）
  cited_by_count    integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

comment on column public.articles.is_featured is
  '推荐标记。当前阶段由管理员在 Supabase Table Editor 手动勾选；'
  '未来接入 Supabase Auth 后，由前端 useAdmin() Hook 控制的一键星标按钮写入。';

create index if not exists idx_articles_journal   on public.articles (journal_id);
create index if not exists idx_articles_pubdate   on public.articles (publication_date desc);
create index if not exists idx_articles_featured  on public.articles (is_featured) where is_featured = true;
create index if not exists idx_articles_fields    on public.articles using gin (fields);

-- ----------------------------------------------------------------------------
-- 3. book_reviews — 书评（期刊书评 + LINGUIST List 书评），与 articles 完全独立
-- ----------------------------------------------------------------------------
create table if not exists public.book_reviews (
  id                    uuid primary key default gen_random_uuid(),
  unique_key          text not null unique,
  source              text not null check (source in ('journal', 'linguist_list')),
  review_title        text not null,
  reviewed_book_title text,                        -- 被评专著书名（前端高亮）
  reviewed_book_authors text,                      -- 被评专著作者（前端高亮）
  reviewer            text,                        -- 书评作者
  journal_id          uuid references public.journals(id) on delete set null,
  doi                 text,
  url                 text,
  publication_date    date,
  volume              text,                         -- OpenAlex biblio.volume（卷号）
  issue               text,                         -- OpenAlex biblio.issue（期号）
  is_cn_author        boolean not null default false, -- 作者单位含 CN/HK/MO 机构
  created_at          timestamptz not null default now()
);

create index if not exists idx_reviews_pubdate on public.book_reviews (publication_date desc);
create index if not exists idx_reviews_source  on public.book_reviews (source);
create index if not exists idx_reviews_cn      on public.book_reviews (is_cn_author);

-- ----------------------------------------------------------------------------
-- 4. updated_at 触发器
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists trg_articles_updated_at on public.articles;
create trigger trg_articles_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Row Level Security —— 当前阶段：全站只读、免登录
-- ----------------------------------------------------------------------------
alter table public.journals     enable row level security;
alter table public.articles     enable row level security;
alter table public.book_reviews enable row level security;

-- 公开只读：匿名 (anon) 与登录 (authenticated) 用户均可 SELECT
drop policy if exists "public read journals" on public.journals;
create policy "public read journals"
  on public.journals for select to anon, authenticated using (true);

drop policy if exists "public read articles" on public.articles;
create policy "public read articles"
  on public.articles for select to anon, authenticated using (true);

drop policy if exists "public read book_reviews" on public.book_reviews;
create policy "public read book_reviews"
  on public.book_reviews for select to anon, authenticated using (true);

-- ----------------------------------------------------------------------------
-- 5.1 表级权限（PostgREST 角色需要显式 GRANT；RLS 在其之上生效）
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;
grant select on public.journals to anon, authenticated;
grant select on public.articles to anon, authenticated;
grant select on public.book_reviews to anon, authenticated;
grant select, insert, update, delete on public.journals to service_role;
grant select, insert, update, delete on public.articles to service_role;
grant select, insert, update, delete on public.book_reviews to service_role;

-- 写权限：本阶段不开放任何 INSERT/UPDATE/DELETE 策略。
--   · scraper 使用 SUPABASE_SERVICE_ROLE_KEY（service_role 绕过 RLS）写入。
--   · 前端仅使用 anon key，天然只读。
--
-- ▶ 未来扩展（接入 Supabase Auth 管理员登录时启用，勿提前放开）：
--   1) 建 admins 表或在 auth.users.user_metadata 标记 role='admin'；
--   2) 启用如下策略（示例）：
--      create policy "admin update featured"
--        on public.articles for update to authenticated
--        using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
--        with check ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');
--   3) 前端 hooks/useAdmin.ts 返回 isAdmin: true 后，卡片显示一键星标按钮。
