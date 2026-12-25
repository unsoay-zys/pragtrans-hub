"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Star } from "lucide-react";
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
  // 期刊名按学科配色：语用学青蓝、翻译学靛蓝、交叉紫色
  const journalColor =
    journal?.field === "pragmatics"
      ? "text-[#0284C7]"
      : journal?.field === "translation"
        ? "text-[#4F46E5]"
        : "text-[#7C3AED]";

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
    <article className="border-b border-hairline py-7 first:pt-0">
      {/* 头部：刊名（按学科明亮配色）+ 等级徽章 + 推荐标记 */}
      <div className="mb-2.5 flex flex-wrap items-center gap-2.5 text-sm">
        {journal?.name && (
          <span className={`italic font-medium ${journalColor}`}>
            {journal.name}
          </span>
        )}
        {journal?.tier && <TierBadge tier={journal.tier} />}
        {article.is_featured && (
          <span className="inline-flex items-center gap-1 text-[12px] font-semibold tracking-wide text-[#B91C1C]">
            <Star className="h-3.5 w-3.5 fill-[#B91C1C] text-[#B91C1C]" aria-hidden />
            {t("card.featured")}
          </span>
        )}
      </div>

      {/* 学术标题：标准学术无衬线字体，高可读性 */}
      <h3 className="mb-2 font-sans text-[19px] font-semibold leading-snug text-[#0F172A]">
        {article.url ? (
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#0284C7]"
          >
            {article.title}
          </a>
        ) : (
          article.title
        )}
      </h3>

      {/* 作者 + 日期（日期等宽） */}
      <div className="mb-3 text-[13.5px] leading-relaxed text-[#4B5563]">
        {article.authors.length > 0 && <span>{article.authors.join(", ")}</span>}
        {article.publication_date && (
          <span className="ml-2 font-mono text-[12.5px] text-[#6B7280]">
            · {article.publication_date}
          </span>
        )}
      </div>

      {/* 摘要（可折叠） */}
      {article.abstract ? (
        <div className="mb-3">
          <p
            className={`text-[15px] leading-relaxed text-[#374151] ${
              expanded ? "" : "line-clamp-3"
            }`}
          >
            {article.abstract}
          </p>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="mt-1.5 inline-flex items-center gap-1 text-sm font-semibold text-[#0369A1] transition-colors hover:text-[#075985]"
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
        <p className="mb-3 text-sm italic text-[#6B7280]">
          {t("card.noAbstract")}
        </p>
      )}

      {/* 操作区：克制的纯文字链接 DOI ↗ · BibTeX */}
      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold tracking-wide">
        {article.doi && (
          <a
            href={`https://doi.org/${article.doi}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#0369A1] transition-colors hover:text-[#075985] hover:underline"
          >
            DOI ↗
          </a>
        )}
        <span className="text-[#CBD5E1]">·</span>
        <button
          onClick={copyBibtex}
          className={`transition-colors hover:underline ${
            copied
              ? "text-[#047857]"
              : "text-[#0369A1] hover:text-[#075985]"
          }`}
        >
          {copied ? t("card.copied") : "BibTeX"}
        </button>

        {/* ▶ 预留开口：useAdmin() 返回 isAdmin: true 后此按钮自动出现。 */}
        {isAdmin && (
          <button
            className="ml-2 inline-flex items-center gap-1 text-[#B91C1C] hover:underline"
            title="Toggle featured (admin only)"
          >
            <Star className="h-3.5 w-3.5" aria-hidden />
          </button>
        )}
      </div>
    </article>
  );
}
