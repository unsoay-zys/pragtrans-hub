"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

/** 三态语言：中文 / English / 双语 */
export type Lang = "zh" | "en" | "dual";

const STORAGE_KEY = "pragtrans-lang";

/** UI 文案字典（学术元数据如标题、摘要恒为英文原文，不进入本字典） */
const DICT = {
  // ── 导航 ──────────────────────────────
  "nav.home": { zh: "首页", en: "Home" },
  "nav.pragmatics": { zh: "语用学", en: "Pragmatics" },
  "nav.translation": { zh: "翻译学", en: "Translation" },
  "nav.crossover": { zh: "交叉前沿", en: "Crossover" },
  "nav.bookReviews": { zh: "书评广场", en: "Book Reviews" },
  "nav.journals": { zh: "期刊目录", en: "Journals" },

  // ── 首页 ──────────────────────────────
  "home.tagline": {
    zh: "语用学 × 翻译学 学术文献追踪",
    en: "Tracking research in Pragmatics & Translation Studies",
  },
  "home.featured": { zh: "本周精读 · 推荐", en: "Featured This Week" },
  "home.latestPragmatics": { zh: "语用学 · 最新文献", en: "Latest in Pragmatics" },
  "home.latestTranslation": {
    zh: "翻译学 · 最新文献",
    en: "Latest in Translation Studies",
  },
  "home.viewAll": { zh: "查看全部", en: "View all" },
  "home.noFeatured": {
    zh: "暂无推荐文献（管理员可在 Supabase 后台勾选 is_featured）",
    en: "No featured articles yet (admins can tick is_featured in Supabase)",
  },

  // ── 筛选器 ────────────────────────────
  "filters.tier": { zh: "JCR 分区", en: "JCR Quartile" },
  "filters.time": { zh: "时间范围", en: "Time range" },
  "filters.journal": { zh: "期刊", en: "Journal" },
  "filters.all": { zh: "全部", en: "All" },
  "filters.allTiers": { zh: "全部分区", en: "All quartiles" },
  "filters.allJournals": { zh: "全部期刊", en: "All journals" },
  "filters.t7d": { zh: "近 7 天", en: "Last 7 days" },
  "filters.t30d": { zh: "近 30 天", en: "Last 30 days" },
  "filters.t90d": { zh: "近 90 天", en: "Last 90 days" },
  "filters.tytd": { zh: "2026 年初至今", en: "Year to date (2026)" },
  "filters.tall": { zh: "全部时间", en: "All time" },
  "filters.resultCount": { zh: "条结果", en: "results" },

  // ── 文献卡片 ──────────────────────────
  "card.expand": { zh: "展开摘要", en: "Show abstract" },
  "card.collapse": { zh: "收起摘要", en: "Hide abstract" },
  "card.noAbstract": { zh: "暂无摘要", en: "No abstract available" },
  "card.copyBibtex": { zh: "复制 BibTeX", en: "Copy BibTeX" },
  "card.copied": { zh: "已复制", en: "Copied" },
  "card.featured": { zh: "推荐", en: "Featured" },
  "card.citations": { zh: "被引", en: "citations" },

  // ── 书评 ──────────────────────────────
  "review.reviewedBook": { zh: "被评专著", en: "Book under review" },
  "review.bookAuthor": { zh: "专著作者", en: "Book author(s)" },
  "review.reviewer": { zh: "书评作者", en: "Reviewer" },
  "review.sourceJournal": { zh: "期刊书评", en: "Journal review" },
  "review.sourceLinguist": { zh: "LINGUIST List", en: "LINGUIST List" },
  // 书评选刊与投稿雷达
  "review.tabTranslation": { zh: "翻译学书评", en: "Translation" },
  "review.tabPragmatics": { zh: "语用学书评", en: "Pragmatics" },
  "review.tabAll": { zh: "全部", en: "All" },
  "review.radarTitle": {
    zh: "书评发表统计 · 投稿雷达",
    en: "Book Review Publication Radar",
  },
  "review.colJournal": { zh: "期刊名称", en: "Journal" },
  "review.colTier": { zh: "JCR 分区", en: "JCR Quartile" },
  "review.colCount": { zh: "收录书评数", en: "Reviews" },
  "review.colYearlyAvg": { zh: "年均篇数", en: "Per year" },
  "review.colIssueAvg": { zh: "期均篇数", en: "Per issue" },
  "review.colCn": { zh: "中国学者篇数 (占比)", en: "CN-affiliated (share)" },
  "review.radarNote": {
    zh: "注：中国学者占比基于 OpenAlex 机构元数据统计，部分短篇书评可能缺失机构信息，实际比例可能略高。",
    en: "Note: CN-affiliated shares are based on OpenAlex institutional metadata; some short reviews lack affiliation data, so actual shares may be slightly higher.",
  },
  "review.allJournals": { zh: "全部期刊", en: "All journals" },
  "review.cnOnly": { zh: "仅看中国学者", en: "CN authors only" },
  "review.feedTitle": { zh: "书评文献流", en: "Review feed" },
  "review.filteredBy": { zh: "当前筛选", en: "Filtered by" },
  "review.clearJournal": { zh: "取消期刊筛选", en: "Clear journal filter" },
  "review.rowHint": {
    zh: "点击期刊行可筛选下方书评",
    en: "Click a journal row to filter reviews below",
  },

  // ── 期刊目录页 ────────────────────────
  "journals.colName": { zh: "期刊", en: "Journal" },
  "journals.colIssn": { zh: "ISSN", en: "ISSN" },
  "journals.colField": { zh: "学科归属", en: "Field" },
  "journals.colTier": { zh: "JCR 分区", en: "JCR Quartile" },
  "journals.colPublisher": { zh: "出版商", en: "Publisher" },
  "journals.tierNote": {
    zh: "分区依据 JCR 2025（2026 年 6 月发布，Web of Science）各学科最佳分区；A&HCI / ESCI 表示该版 JCR 未给出分区，仅被相应索引收录。",
    en: "Quartiles follow the best JCR quartile per category in JCR 2025 (released June 2026, Web of Science). A&HCI / ESCI indicate no JCR quartile in that release, indexed only in the respective citation index.",
  },

  // ── 页面标题与简介 ────────────────────
  "pages.pragmaticsDesc": {
    zh: "追踪语用学核心期刊的最新研究：礼貌与不礼貌、面子、言语行为、会话分析等。",
    en: "Latest research from core pragmatics journals: (im)politeness, face, speech acts, conversation analysis and more.",
  },
  "pages.translationDesc": {
    zh: "追踪翻译学核心期刊的最新研究：笔译、口译、视听翻译、翻译技术与教学等。",
    en: "Latest research from core translation journals: translation, interpreting, AVT, translation technology and training.",
  },
  "pages.crossoverDesc": {
    zh: "同时带有语用学与翻译学标签的文献——两学科的交叉地带。",
    en: "Articles tagged with both Pragmatics and Translation — where the two fields meet.",
  },
  "pages.reviewsDesc": {
    zh: "书评选刊与投稿雷达：按学科汇总各刊书评发表情况，高亮被评专著，并标注中国学者机构。",
    en: "Book review venue & submission radar: journal-level review statistics by field, reviewed books highlighted, with CN-affiliated authorship flagged.",
  },
  "pages.journalsDesc": {
    zh: "本站收录的 25 本期刊。点击刊名可跳转至对应学科的筛选结果。",
    en: "The 25 journals tracked by this site. Click a title to filter its articles.",
  },

  // ── 高频研究热点 / 短语云 ──────────────
  "cloud.title": { zh: "高频研究热点", en: "Trending Research Topics" },
  "cloud.subtitle": {
    zh: "基于当前文献标题与摘要自动提取",
    en: "Auto-extracted from titles & abstracts of loaded articles",
  },
  "cloud.range30": { zh: "近 30 天", en: "30d" },
  "cloud.range90": { zh: "近 90 天", en: "90d" },
  "cloud.rangeAll": { zh: "全部", en: "All" },
  "cloud.expand": { zh: "展开全部", en: "Show all" },
  "cloud.collapse": { zh: "收起", en: "Collapse" },
  "cloud.hint": {
    zh: "点击热词筛选下方文献",
    en: "Click a topic to filter the articles below",
  },
  "cloud.clear": { zh: "清除筛选", en: "Clear filter" },
  "cloud.empty": {
    zh: "暂无可提取的热点词",
    en: "No topics to extract yet",
  },
  "cloud.papers": { zh: "篇", en: "articles" },
  "cloud.rangeAria": {
    zh: "热词统计时间范围",
    en: "Topic time window",
  },

  // ── 通用 ──────────────────────────────
  "common.noResults": {
    zh: "暂无符合条件的文献。抓取任务每天 08:00（北京时间）更新。",
    en: "No matching articles. The scraper syncs daily at 08:00 (Beijing time).",
  },
  "common.loading": { zh: "加载中…", en: "Loading…" },
  "common.empty": { zh: "暂无数据", en: "No data yet" },

  // ── 学科名 ────────────────────────────
  "field.pragmatics": { zh: "语用学", en: "Pragmatics" },
  "field.translation": { zh: "翻译学", en: "Translation" },
  "field.both": { zh: "交叉", en: "Both" },

  // ── 页脚 ──────────────────────────────
  "footer.dataSource": {
    zh: "数据来源：OpenAlex · LINGUIST List",
    en: "Data sources: OpenAlex · LINGUIST List",
  },
  "footer.madeFor": {
    zh: "面向师生的学术文献追踪站点",
    en: "A literature tracker for teachers and students",
  },
} as const;

export type DictKey = keyof typeof DICT;

interface I18nContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** 按当前语言取值；双语模式返回「中文 English」 */
  t: (key: DictKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("zh");

  // 从 localStorage 恢复（持久化）
  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "zh" || saved === "en" || saved === "dual") {
      setLangState(saved);
    }
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    window.localStorage.setItem(STORAGE_KEY, l);
  }, []);

  const t = useCallback(
    (key: DictKey) => {
      const entry = DICT[key];
      if (lang === "zh") return entry.zh;
      if (lang === "en") return entry.en;
      return `${entry.zh} ${entry.en}`;
    },
    [lang]
  );

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
