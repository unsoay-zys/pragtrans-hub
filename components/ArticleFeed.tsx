"use client";

import { useEffect, useMemo, useState } from "react";
import type { Article, Field } from "@/lib/types";
import { useI18n } from "@/lib/i18n";
import { fieldTheme } from "@/lib/theme";
import { KeywordCloud } from "./KeywordCloud";
import { ArticleList } from "./ArticleList";

function normalizeForMatch(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ");
}

/** 学科文献流：顶部热词云 + 下方文献列表；点击热词实时过滤（可切换、可清除） */
export function ArticleFeed({
  articles,
  field,
}: {
  articles: Article[];
  field: Field;
}) {
  const { lang, t } = useI18n();
  const [activePhrase, setActivePhrase] = useState<string | null>(null);
  const th = fieldTheme(field);

  const filtered = useMemo(() => {
    if (!activePhrase) return articles;
    const needle = normalizeForMatch(activePhrase);
    return articles.filter((a) =>
      normalizeForMatch(`${a.title} ${a.abstract ?? ""}`).includes(needle)
    );
  }, [articles, activePhrase]);

  // 侧栏/URL 筛选变化导致当前热词命中 0 篇时，自动清除热词筛选
  useEffect(() => {
    if (activePhrase && filtered.length === 0) {
      setActivePhrase(null);
    }
  }, [activePhrase, filtered.length]);

  const handleSelect = (phrase: string) => {
    setActivePhrase((prev) => (prev?.toLowerCase() === phrase ? null : phrase));
  };

  const summary = activePhrase
    ? lang === "en"
      ? `Filtered by "${activePhrase}" (${filtered.length} ${t("cloud.papers")})`
      : lang === "zh"
      ? `已按「${activePhrase}」筛选（共 ${filtered.length} 篇）`
      : `已按「${activePhrase}」筛选（共 ${filtered.length} 篇） / Filtered by "${activePhrase}" (${filtered.length} articles)`
    : "";

  return (
    <div>
      <KeywordCloud
        articles={articles}
        field={field}
        activePhrase={activePhrase}
        onSelect={handleSelect}
      />
      {activePhrase && (
        <div className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md border border-hairline bg-surface px-3.5 py-2 text-[13px] text-ink">
          <span className="font-semibold">{summary}</span>
          <span className="text-hairline" aria-hidden>
            ·
          </span>
          <button
            type="button"
            onClick={() => setActivePhrase(null)}
            className={`font-semibold transition-colors hover:underline ${th.link}`}
          >
            {t("cloud.clear")}
          </button>
        </div>
      )}
      <ArticleList articles={filtered} />
    </div>
  );
}
