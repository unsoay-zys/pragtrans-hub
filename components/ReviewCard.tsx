"use client";

import { BookOpen, ExternalLink } from "lucide-react";
import type { BookReview } from "@/lib/types";
import { useI18n } from "@/lib/i18n";
import { TierBadge } from "./Badges";
import { buildProxyUrl, useInstitutionalProxy } from "./InstitutionalAccess";

export function ReviewCard({ review }: { review: BookReview }) {
  const { t, lang } = useI18n();
  const { config: proxyConfig } = useInstitutionalProxy();
  const isLinguist = review.source === "linguist_list";

  const targetUrl = review.doi
    ? `https://doi.org/${review.doi}`
    : review.url || "";
  const proxyUrl = buildProxyUrl(targetUrl, proxyConfig);
  const proxyLabel =
    lang === "en"
      ? "Full Text (Proxy)"
      : lang === "zh"
      ? "机构全文"
      : "机构全文 / Proxy";

  return (
    <article className="rounded-lg border border-hairline bg-surface p-5">
      {/* 来源徽章 */}
      <div className="mb-2.5 flex flex-wrap items-center gap-2 text-sm">
        <span
          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[12px] font-semibold text-white ${
            isLinguist ? "bg-[#527C78]" : "bg-[#7189A2]"
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden />
          {isLinguist ? t("review.sourceLinguist") : t("review.sourceJournal")}
        </span>
        {review.journals?.name && (
          <span className="journal-name text-sm">{review.journals.name}</span>
        )}
        {review.journals?.tier && <TierBadge tier={review.journals.tier} />}
        {review.publication_date && (
          <span className="font-mono text-[12.5px] text-muted">
            {review.publication_date}
          </span>
        )}
      </div>

      {/* 被评专著（高亮） */}
      {review.reviewed_book_title ? (
        <div className="mb-2.5 rounded-md border-l-4 border-[#C47C60] bg-[#F5EAE4] px-3.5 py-2.5">
          <div className="text-[12px] font-bold uppercase tracking-wide text-[#92563F]">
            {t("review.reviewedBook")}
          </div>
          <div className="text-[17px] font-bold leading-snug text-[#92563F]">
            {review.reviewed_book_title}
          </div>
          {review.reviewed_book_authors && (
            <div className="mt-1 text-sm font-medium text-[#92563F]">
              {t("review.bookAuthor")}: {review.reviewed_book_authors}
            </div>
          )}
        </div>
      ) : (
        <h3 className="mb-2 text-[17px] font-semibold leading-snug text-ink">
          {review.review_title}
        </h3>
      )}

      {/* 书评标题（解析出书名时作为副信息展示） */}
      {review.reviewed_book_title && (
        <p className="mb-2 text-[14px] leading-relaxed text-[#3A4650]">
          {review.review_title}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-hairline pt-3 text-[14px]">
        {review.reviewer && (
          <span className="text-muted">
            {t("review.reviewer")}: {review.reviewer}
          </span>
        )}
        {review.is_cn_author && (
          <span
            className="inline-block rounded px-1.5 py-0.5 font-sans text-[11px] font-semibold leading-tight bg-[#E7EFEB] text-[#365E59] ring-1 ring-inset ring-[#C8DCD4]"
            title="含中国学者机构（CN / HK / MO，基于 OpenAlex 机构元数据）"
          >
            CN
          </span>
        )}
        {review.url && (
          <a
            href={review.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-md border border-hairline px-3 py-1 text-[13px] font-semibold text-[#527C78] hover:border-[#527C78] hover:text-[#365E59]"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            {review.doi ? "DOI" : "Link"}
          </a>
        )}
        {proxyUrl && (
          <a
            href={proxyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-md border border-[#C47C60]/50 bg-[#F5EAE4]/50 px-3 py-1 text-[13px] font-semibold text-[#92563F] hover:border-[#92563F] hover:text-[#7A4430]"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            {proxyLabel}
          </a>
        )}
      </div>
    </article>
  );
}