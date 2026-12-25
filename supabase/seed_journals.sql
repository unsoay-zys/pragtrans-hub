-- ============================================================================
-- PragTrans Hub — Seed: 27 本核心期刊（语用学 13 + 翻译学 14）
-- ----------------------------------------------------------------------------
-- 数据真实性说明（按项目硬性规则）：
--   · 刊名与 ISSN 依据出版社长期公开记录整理，置信度高的不另标注；
--   · 个别刊物的 ISSN 记忆置信度不足，行尾标注「未核验」，请以出版社页面
--     或 https://portal.issn.org 为准修正后再使用；
--   · 双保险：scraper 首次运行时按 ISSN 调 OpenAlex /sources/issn:{issn}
--     并比对返回的 display_name 与这里的 name，不匹配则告警拒绝抓取该刊，
--     防止 ISSN 错误导致张冠李戴。
-- tier（T1/T2/T3）为本站编辑分级配置，非官方评价，可在后台随时调整。
-- ============================================================================

insert into public.journals (name, issn, eissn, field, tier, needs_keyword_filter, publisher) values
-- ── 语用学 Pragmatics（13）──────────────────────────────────────────────
  ('Journal of Pragmatics',              '0378-2166', '1879-1387', 'pragmatics',  'T1', false, 'Elsevier'),
  ('Journal of Politeness Research',     '1612-5681', '1613-4877', 'pragmatics',  'T1', false, 'De Gruyter Mouton'),
  ('Intercultural Pragmatics',           '1612-295X', '1613-365X', 'pragmatics',  'T1', false, 'De Gruyter Mouton'),
  ('Discourse Studies',                  '1461-4456', '1748-9017', 'pragmatics',  'T1', false, 'SAGE'),
  ('Pragmatics',                         '1018-2101', '2406-4238', 'pragmatics',  'T2', false, 'John Benjamins / IPrA'),
  ('Pragmatics & Cognition',             '0929-0907', '1569-9943', 'pragmatics',  'T2', false, 'John Benjamins'),
  ('Pragmatics and Society',             '1878-9714', '1878-9722', 'pragmatics',  'T2', false, 'John Benjamins'),
  ('International Review of Pragmatics', '1877-3095', '1877-3109', 'pragmatics',  'T2', false, 'Brill'),
  ('Journal of Historical Pragmatics',   '1566-5852', '1569-9854', 'pragmatics',  'T2', false, 'John Benjamins'),
  ('Discourse & Society',                '0957-9265', '1460-3624', 'pragmatics',  'T2', false, 'SAGE'),
  ('Discourse, Context & Media',         '2211-6958', null,        'pragmatics',  'T2', false, 'Elsevier'),
  -- 宽口径语言学期刊：标题/摘要需过关键词池
  ('Lingua',                             '0024-3841', '1872-6135', 'pragmatics',  'T3', true,  'Elsevier'),
  ('Language & Communication',           '0271-5309', '1873-3395', 'pragmatics',  'T3', true,  'Elsevier'),

-- ── 翻译学 Translation（14）─────────────────────────────────────────────
  ('Target',                                  '0924-1884', '1569-9986', 'translation', 'T1', false, 'John Benjamins'),
  ('The Translator',                          '1355-6509', '1757-0409', 'translation', 'T1', false, 'Taylor & Francis'),
  ('Translation Studies',                     '1478-1700', '1751-2921', 'translation', 'T1', false, 'Taylor & Francis'),
  ('Interpreting',                            '1384-6647', '1569-992X', 'translation', 'T1', false, 'John Benjamins'),
  ('Meta',                                    '0026-0452', '1492-1421', 'translation', 'T2', false, 'Les Presses de l''Université de Montréal'),
  ('Babel',                                   '0521-9744', '1569-9660', 'translation', 'T2', false, 'John Benjamins'),
  ('Perspectives',                            '0907-676X', '1747-6623', 'translation', 'T2', false, 'Taylor & Francis'),
  ('Across Languages and Cultures',           '1585-1923', '1588-2519', 'translation', 'T2', false, 'Akadémiai Kiadó'),
  ('The Interpreter and Translator Trainer',  '1750-399X', '1757-0417', 'translation', 'T2', false, 'Taylor & Francis'),
  ('Translation and Interpreting Studies',    '1932-2798', '1876-2700', 'translation', 'T2', false, 'John Benjamins'),
  ('Chinese Translators Journal',             '1000-873X', null,        'translation', 'T2', false, '中国翻译协会'),
  -- 宽口径期刊：需关键词池过滤出翻译研究论文
  ('Foreign Language Teaching and Research',  '1000-0429', null,        'translation', 'T3', true,  '外语教学与研究出版社'),
  ('The Journal of Specialised Translation',  '1740-357X', null,        'translation', 'T3', false, 'University of Roehampton'),
  ('Translation Spaces',                      '2211-3711', '2211-372X', 'translation', 'T3', false, 'John Benjamins')  -- ⚠ ISSN 未核验（记忆置信度中等），请以 https://benjamins.com/catalog/ts 为准
on conflict (name) do nothing;
