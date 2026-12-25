-- ============================================================================
-- PragTrans Hub — Seed: 25 本核心期刊（语用学 13 + 翻译学 12）
-- ----------------------------------------------------------------------------
-- 数据真实性说明（按项目硬性规则）：
--   · 刊名与 ISSN 依据出版社长期公开记录整理，置信度高的不另标注；
--   · 个别刊物的 ISSN 记忆置信度不足，行尾标注「未核验」，请以出版社页面
--     或 https://portal.issn.org 为准修正后再使用；
--   · 双保险：scraper 首次运行时按 ISSN 调 OpenAlex /sources/issn:{issn}
--     并比对返回的 display_name 与这里的 name，不匹配则告警拒绝抓取该刊，
--     防止 ISSN 错误导致张冠李戴。
--
-- tier 口径：JCR 2025（Clarivate / Web of Science，2026 年 6 月发布），
--   取该刊在 SSCI / AHCI / ESCI 各学科类别中按影响因子（JIF）的「最佳 JCR 分区」，
--   即 Q1 / Q2 / Q3 / Q4。
--   · A&HCI = 仅被艺术与人文引文索引收录、该版 JCR 未给出分区（如 Meta）；
--   · ESCI  = 仅被新兴来源引文索引收录、该版 JCR 未给出分区
--             （International Review of Pragmatics、Translation Spaces）。
--   数据来源为公开期刊目录交叉核验（科研通 / LetPub / JournalCompass /
--   Scholay / 武汉大学图书馆期刊目录 / 各单位官网），属二手来源，正式考核请以
--   Clarivate 官方 Journal Citation Reports 为准。
-- ============================================================================

insert into public.journals (name, issn, eissn, field, tier, needs_keyword_filter, publisher) values
-- ── 语用学 Pragmatics（13）──────────────────────────────────────────────
  ('Journal of Pragmatics',              '0378-2166', '1879-1387', 'pragmatics',  'Q1', false, 'Elsevier'),
  ('Journal of Politeness Research',     '1612-5681', '1613-4877', 'pragmatics',  'Q2', false, 'De Gruyter Mouton'),
  ('Intercultural Pragmatics',           '1612-295X', '1613-365X', 'pragmatics',  'Q2', false, 'De Gruyter Mouton'),
  ('Discourse Studies',                  '1461-4456', '1748-9017', 'pragmatics',  'Q2', false, 'SAGE'),
  ('Pragmatics',                         '1018-2101', '2406-4238', 'pragmatics',  'Q3', false, 'John Benjamins / IPrA'),
  ('Pragmatics & Cognition',             '0929-0907', '1569-9943', 'pragmatics',  'Q3', false, 'John Benjamins'),
  ('Pragmatics and Society',             '1878-9714', '1878-9722', 'pragmatics',  'Q3', false, 'John Benjamins'),
  ('International Review of Pragmatics', '1877-3095', '1877-3109', 'pragmatics',  'ESCI', false, 'Brill'),
  ('Journal of Historical Pragmatics',   '1566-5852', '1569-9854', 'pragmatics',  'Q3', false, 'John Benjamins'),
  ('Discourse & Society',                '0957-9265', '1460-3624', 'pragmatics',  'Q2', false, 'SAGE'),
  ('Discourse, Context & Media',         '2211-6958', null,        'pragmatics',  'Q1', false, 'Elsevier'),
  -- 宽口径语言学期刊：标题/摘要需过关键词池
  ('Lingua',                             '0024-3841', '1872-6135', 'pragmatics',  'Q2', true,  'Elsevier'),
  ('Language & Communication',           '0271-5309', '1873-3395', 'pragmatics',  'Q2', true,  'Elsevier'),

-- ── 翻译学 Translation（12）─────────────────────────────────────────────
  ('Target',                                  '0924-1884', '1569-9986', 'translation', 'Q2', false, 'John Benjamins'),
  ('The Translator',                          '1355-6509', '1757-0409', 'translation', 'Q2', false, 'Taylor & Francis'),
  ('Translation Studies',                     '1478-1700', '1751-2921', 'translation', 'Q2', false, 'Taylor & Francis'),
  ('Interpreting',                            '1384-6647', '1569-992X', 'translation', 'Q2', false, 'John Benjamins'),
  ('Meta',                                    '0026-0452', '1492-1421', 'translation', 'A&HCI', false, 'Les Presses de l''Université de Montréal'),
  ('Babel',                                   '0521-9744', '1569-9660', 'translation', 'Q4', false, 'John Benjamins'),
  ('Perspectives',                            '0907-676X', '1747-6623', 'translation', 'Q2', false, 'Taylor & Francis'),
  ('Across Languages and Cultures',           '1585-1923', '1588-2519', 'translation', 'Q3', false, 'Akadémiai Kiadó'),
  ('The Interpreter and Translator Trainer',  '1750-399X', '1757-0417', 'translation', 'Q1', false, 'Taylor & Francis'),
  ('Translation and Interpreting Studies',    '1932-2798', '1876-2700', 'translation', 'Q2', false, 'John Benjamins'),
  ('The Journal of Specialised Translation',  '1740-357X', null,        'translation', 'Q2', false, 'University of Roehampton'),
  ('Translation Spaces',                      '2211-3711', '2211-372X', 'translation', 'ESCI', false, 'John Benjamins')  -- ⚠ ISSN 未核验（记忆置信度中等），请以 https://benjamins.com/catalog/ts 为准
on conflict (name) do nothing;
