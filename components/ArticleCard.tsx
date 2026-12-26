"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Star } from "lucide-react";
import type { Article } from "@/lib/types";
import { toBibtex } from "@/lib/bibtex";
import { useI18n } from "@/lib/i18n";
import { useAdmin } from "@/hooks/useAdmin";
import { TierBadge } from "./Badges";
import { fieldTheme } from "@/lib/theme";
import { buildProxyUrl, useInstitutionalProxy } from "./InstitutionalAccess";

export function ArticleCard({ article }: { article: Article }) {
  const { t, lang } = useI18n();
  const { isAdmin } = useAdmin(); // 当前恒为 false；接入 Auth 后自动显示星标按钮
  const { config: proxyConfig } = useInstitutionalProxy();
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const journal = article.journals;
  // 期刊名按学科强调色：语用学灰绿 / 翻译学陶土橙 / 交叉雾霾蓝
  const journalColor = fieldTheme(journal?.field).accent;

  const targetUrl = article.doi
    ? `https://doi.org/${article.doi}`
    : article.url || "";
  const proxyUrl = buildProxyUrl(targetUrl, proxyConfig);
  const proxyLabel =
    lang === "en"
      ? "Full Text (Proxy) ↗"
      : lang === "zh"
      ? "机构全文 ↗"
      : "机构全文 / Proxy ↗";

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
          <span className="inline-flex items-center gap-1 text-[12px] font-semibold tracking-wide text-[#92563F]">
            <Star className="h-3.5 w-3.5 fill-[#92563F] text-[#92563F]" aria-hidden />
            {t("card.featured")}
          </span>
        )}
      </div>

      {/* 学术标题：标准学术无衬线字体，高可读性 */}
      <h3 className="mb-2 font-sans text-[19px] font-semibold leading-snug text-ink">
        {article.url ? (
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#527C78]"
          >
            {article.title}
          </a>
        ) : (
          article.title
        )}
      </h3>

      {/* 作者 + 日期（日期等宽） */}
      <div className="mb-3 text-[13.5px] leading-relaxed text-muted">
        {article.authors.length > 0 && <span>{article.authors.join(", ")}</span>}
        {article.publication_date && (
          <span className="ml-2 font-mono text-[12.5px] text-muted">
            · {article.publication_date}
          </span>
        )}
      </div>

      {/* 摘要（可折叠） */}
      {article.abstract ? (
        <div className="mb-3">
          <p
            className={`text-[15px] leading-relaxed text-[#3A4650] ${
              expanded ? "" : "line-clamp-3"
            }`}
          >
            {article.abstract}
          </p>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="mt-1.5 inline-flex items-center gap-1 text-sm font-semibold text-[#527C78] transition-colors hover:text-[#365E59]"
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
        <p className="mb-3 text-sm italic text-muted">
          {t("card.noAbstract")}
        </p>
      )}

      {/* 操作区：克制的纯文字链接 DOI ↗ · 机构全文 ↗ · BibTeX */}
      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold tracking-wide">
        {article.doi && (
          <a
            href={`https://doi.org/${article.doi}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#527C78] transition-colors hover:text-[#365E59] hover:underline"
          >
            DOI ↗
          </a>
        )}
        {proxyUrl && (
          <>
            {article.doi && <span className="text-hairline">·</span>}
            <a
              href={proxyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#92563F] transition-colors hover:text-[#7A4430] hover:underline"
            >
              {proxyLabel}
            </a>
          </>
        )}
        <span className="text-hairline">·</span>
        <button
          onClick={copyBibtex}
          className={`transition-colors hover:underline ${
            copied
              ? "text-[#527C78]"
              : "text-[#527C78] hover:text-[#365E59]"
          }`}
        >
          {copied ? t("card.copied") : "BibTeX"}
        </button>

        {/* ▶ 预留开口：useAdmin() 返回 isAdmin: true 后此按钮自动出现。 */}
        {isAdmin && (
          <button
            className="ml-2 inline-flex items-center gap-1 text-[#92563F] hover:underline"
            title="Toggle featured (admin only)"
          >
            <Star className="h-3.5 w-3.5" aria-hidden />
          </button>
        )}
      </div>
    </article>
  );
}