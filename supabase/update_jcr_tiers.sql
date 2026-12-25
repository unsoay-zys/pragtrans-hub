-- ============================================================================
-- PragTrans Hub — 线上 journals.tier 同步为 JCR 2025 分区
-- ----------------------------------------------------------------------------
-- 执行位置：Supabase Dashboard → SQL Editor → New query → 粘贴运行
--
-- 口径：JCR 2025（Clarivate / Web of Science，2026 年 6 月发布），取各刊在
--   SSCI / AHCI / ESCI 学科类别中按影响因子（JIF）的「最佳 JCR 分区」。
--   · A&HCI = 仅被 A&HCI 收录、该版无 JCR 分区（Meta）
--   · ESCI  = 仅被 ESCI 收录、该版无 JCR 分区
--             （International Review of Pragmatics、Translation Spaces）
--   数据经科研通 / LetPub / JournalCompass / Scholay / 武汉大学图书馆期刊目录 /
--   各出版社官网交叉核验，属二手来源；正式考核请以 Clarivate 官方 JCR 为准。
--
-- 注意：线上 journals 表若仍保留旧的 CHECK (tier in ('T1','T2','T3')) 约束，
--   直接 UPDATE 会被拒绝，故脚本先替换约束再更新（幂等，可重复执行）。
-- ============================================================================

-- 1) 替换 CHECK 约束：T1/T2/T3 → JCR Q1~Q4 / A&HCI / ESCI
alter table public.journals
  drop constraint if exists journals_tier_check;

alter table public.journals
  add constraint journals_tier_check
  check (tier in ('Q1', 'Q2', 'Q3', 'Q4', 'A&HCI', 'ESCI'));

-- 2) 按刊名逐条更新（25 本）
update public.journals set tier = 'Q1' where name = 'Journal of Pragmatics';
update public.journals set tier = 'Q2' where name = 'Journal of Politeness Research';
update public.journals set tier = 'Q2' where name = 'Intercultural Pragmatics';
update public.journals set tier = 'Q2' where name = 'Discourse Studies';
update public.journals set tier = 'Q3' where name = 'Pragmatics';
update public.journals set tier = 'Q3' where name = 'Pragmatics & Cognition';
update public.journals set tier = 'Q3' where name = 'Pragmatics and Society';
update public.journals set tier = 'ESCI' where name = 'International Review of Pragmatics';
update public.journals set tier = 'Q3' where name = 'Journal of Historical Pragmatics';
update public.journals set tier = 'Q2' where name = 'Discourse & Society';
update public.journals set tier = 'Q1' where name = 'Discourse, Context & Media';
update public.journals set tier = 'Q2' where name = 'Lingua';
update public.journals set tier = 'Q2' where name = 'Language & Communication';

update public.journals set tier = 'Q2' where name = 'Target';
update public.journals set tier = 'Q2' where name = 'The Translator';
update public.journals set tier = 'Q2' where name = 'Translation Studies';
update public.journals set tier = 'Q2' where name = 'Interpreting';
update public.journals set tier = 'A&HCI' where name = 'Meta';
update public.journals set tier = 'Q4' where name = 'Babel';
update public.journals set tier = 'Q2' where name = 'Perspectives';
update public.journals set tier = 'Q3' where name = 'Across Languages and Cultures';
update public.journals set tier = 'Q1' where name = 'The Interpreter and Translator Trainer';
update public.journals set tier = 'Q2' where name = 'Translation and Interpreting Studies';
update public.journals set tier = 'Q2' where name = 'The Journal of Specialised Translation';
update public.journals set tier = 'ESCI' where name = 'Translation Spaces';

-- 3) 核验：应无 T1/T2/T3 残留，且 25 本均落在新分区内
select tier, count(*) as journals
from public.journals
group by tier
order by
  case tier
    when 'Q1' then 1 when 'Q2' then 2 when 'Q3' then 3 when 'Q4' then 4
    when 'A&HCI' then 5 when 'ESCI' then 6 else 7
  end;
