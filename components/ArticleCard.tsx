"use client";

import { useState } from "react";
import { Check, ChevronDown, ChevronUp, Star } from "lucide-react";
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
    <article className="border-b border-hairline py-7 first:pt-0">
      {/* 头部：刊名（斜体浅灰）+ 等级徽章 + 推荐标记 */}
      <div className="mb-2 flex flex-wrap items-center gap-2.5 text-xs">
        {journal?.name && <span className="journal-name">{journal.name}</span>}
        {journal?.tier && <TierBadge tier={journal.tier} />}
        {article.is_featured && (
          <span className="inline-flex items-center gap-1 font-mono text-[10px] tracking-wider text-[#9C3D34]">
            <Star className="h-3 w-3 fill-[#9C3D34] text-[#9C3D34]" aria-hidden />
            {t("card.featured")}
          </span>
        )}
      </div>

      {/* 学术标题：Instrument Serif 点缀 */}
      <h3 className="mb-2 font-serif text-[21px] leading-snug text-ink">
        {article.url ? (
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-muted"
          >
            {article.title}
          </a>
        ) : (
          article.title
        )}
      </h3>

      {/* 作者 + 日期（日期等宽） */}
      <div className="mb-3 text-xs leading-relaxed text-muted">
        {article.authors.length > 0 && <span>{article.authors.join(", ")}</span>}
        {article.publication_date && (
          <span className="ml-2 font-mono text-[11px] text-muted/80">
            · {article.publication_date}
          </span>
        )}
      </div>

      {/* 摘要（可折叠） */}
      {article.abstract ? (
        <div className="mb-3">
          <p
            className={`text-[13px] leading-relaxed text-ink/80 ${
              expanded ? "" : "line-clamp-3"
            }`}
          >
            {article.abstract}
          </p>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] tracking-wide text-muted transition-colors hover:text-ink"
          >
            {expanded ? (
              <>
                <ChevronUp className="h-3 w-3" aria-hidden />
                {t("card.collapse")}
              </>
            ) : (
              <>
                <ChevronDown className="h-3 w-3" aria-hidden />
                {t("card.expand")}
              </>
            )}
          </button>
        </div>
      ) : (
        <p className="mb-3 text-xs italic text-muted/70">
          {t("card.noAbstract")}
        </p>
      )}

      {/* 操作区：克制的纯文字链接 DOI ↗ · BibTeX */}
      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-wide">
        {article.doi && (
          <a
            href={`https://doi.org/${article.doi}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted transition-colors hover:text-ink hover:underline"
          >
            DOI ↗
          </a>
        )}
        <span className="text-hairline">·</span>
        <button
          onClick={copyBibtex}
          className={`transition-colors hover:underline ${
            copied ? "text-[#355E58]" : "text-muted hover:text-ink"
          }`}
        >
          {copied ? t("card.copied") : "BibTeX"}
        </button>

        {/* ▶ 预留开口：useAdmin() 返回 isAdmin: true 后此按钮自动出现。 */}
        {isAdmin && (
          <button
            className="ml-2 inline-flex items-center gap-1 text-[#9C3D34] hover:underline"
            title="Toggle featured (admin only)"
          >
            <Star className="h-3 w-3" aria-hidden />
          </button>
        )}
      </div>
    </article>
  );
}
