"use client";

import type { Article } from "@/lib/types";
import { useI18n } from "@/lib/i18n";
import { ArticleCard } from "./ArticleCard";

export function ArticleList({ articles }: { articles: Article[] }) {
  const { t } = useI18n();
  if (articles.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-hairline bg-surface p-8 text-center text-[15px] text-muted">
        {t("common.noResults")}
      </p>
    );
  }
  return (
    <div className="space-y-4">
      {articles.map((a) => (
        <ArticleCard key={a.id} article={a} />
      ))}
    </div>
  );
}
