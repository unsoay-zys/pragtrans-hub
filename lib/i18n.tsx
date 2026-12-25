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
    zh: "期刊书评与 LINGUIST List 书评，高亮被评专著。",
    en: "Book reviews from journals and the LINGUIST List, with reviewed books highlighted.",
  },
  "pages.journalsDesc": {
    zh: "本站收录的 25 本期刊。点击刊名可跳转至对应学科的筛选结果。",
    en: "The 25 journals tracked by this site. Click a title to filter its articles.",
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
