"use client";

import { useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Star,
} from "lucide-react";
import type { Article } from "@/lib/types";
import { toBibtex } from "@/lib/bibtex";
import { useI18n } from "@/lib/i18n";
import { useAdmin } from "@/hooks/useAdmin";
import { TierBadge } from "./Badges";

export function ArticleCard({ article }: { article: Article }) {
  const { t } = useI18n();
  const { isAdmin } = useAdmin(); // 当前恒为 false；接入 Auth 后自动显示星标按钮
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const journal = article.journals;

  const copyBibtex = async () => {
    try {
      await navigator.clipboard.writeText(toBibtex(article));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 剪贴板权限被拒时静默失败
    }
  };

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      {/* 头部：期刊名（紫色斜体）+ 等级徽章 + 推荐标记 */}
      <div className="mb-2 flex flex-wrap items-center gap-2 text-sm">
        {journal?.name && <span className="journal-name">{journal.name}</span>}
        {journal?.tier && <TierBadge tier={journal.tier} />}
        {article.is_featured && (
          <span className="inline-flex items-center gap-1 rounded bg-rose-100 px-1.5 py-0.5 text-[11px] font-bold text-rose-700">
            <Star className="h-3 w-3 fill-rose-600 text-rose-600" aria-hidden />
            {t("card.featured")}
          </span>
        )}
      </div>

      {/* 标题（保持英文原文） */}
      <h3 className="mb-1.5 text-base font-semibold leading-snug text-slate-900">
        {article.url ? (
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand-light hover:underline"
          >
            {article.title}
          </a>
        ) : (
          article.title
        )}
      </h3>

      {/* 作者 + 日期 */}
      <div className="mb-3 text-sm text-slate-600">
        {article.authors.length > 0 && (
          <span>{article.authors.join(", ")}</span>
        )}
        {article.publication_date && (
          <span className="ml-2 text-slate-400">
            · {article.publication_date}
          </span>
        )}
      </div>

      {/* 摘要（可折叠） */}
      {article.abstract ? (
        <div className="mb-3">
          <p
            className={`text-sm leading-relaxed text-slate-700 ${
              expanded ? "" : "line-clamp-3"
            }`}
          >
            {article.abstract}
          </p>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-brand-light hover:underline"
          >
            {expanded ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden />
                {t("card.collapse")}
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden />
                {t("card.expand")}
              </>
            )}
          </button>
        </div>
      ) : (
        <p className="mb-3 text-sm italic text-slate-400">
          {t("card.noAbstract")}
        </p>
      )}

      {/* 操作区：DOI 链接 + 复制 BibTeX + （预留）星标 */}
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
        {article.doi && (
          <a
            href={`https://doi.org/${article.doi}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-brand-light hover:text-brand-light"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            DOI
          </a>
        )}
        <button
          onClick={copyBibtex}
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold text-white transition-colors ${
            copied ? "bg-emerald-600" : "bg-brand hover:bg-brand-light"
          }`}
        >
          {copied ? (
            <Check className="h-3.5 w-3.5" aria-hidden />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden />
          )}
          {copied ? t("card.copied") : t("card.copyBibtex")}
        </button>

        {/* ▶ 预留开口：useAdmin() 返回 isAdmin: true 后此按钮自动出现。
              点击将调用 Supabase UPDATE articles SET is_featured，
              数据库侧策略见 supabase/schema.sql 末尾注释。 */}
        {isAdmin && (
          <button
            className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-600"
            title="Toggle featured (admin only)"
          >
            <Star className="h-3.5 w-3.5" aria-hidden />
          </button>
        )}
      </div>
    </article>
  );
}
