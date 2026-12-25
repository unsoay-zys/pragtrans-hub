"use client";

import { BookOpen, ExternalLink } from "lucide-react";
import type { BookReview } from "@/lib/types";
import { useI18n } from "@/lib/i18n";
import { TierBadge } from "./Badges";

export function ReviewCard({ review }: { review: BookReview }) {
  const { t } = useI18n();
  const isLinguist = review.source === "linguist_list";

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      {/* 来源徽章 */}
      <div className="mb-2.5 flex flex-wrap items-center gap-2 text-sm">
        <span
          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[12px] font-semibold text-white ${
            isLinguist ? "bg-teal-600" : "bg-purple-600"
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
          <span className="font-mono text-[12.5px] text-[#6B7280]">
            {review.publication_date}
          </span>
        )}
      </div>

      {/* 被评专著（高亮） */}
      {review.reviewed_book_title ? (
        <div className="mb-2.5 rounded-md border-l-4 border-amber-500 bg-amber-50 px-3.5 py-2.5">
          <div className="text-[12px] font-bold uppercase tracking-wide text-amber-800">
            {t("review.reviewedBook")}
          </div>
          <div className="text-[17px] font-bold leading-snug text-amber-950">
            {review.reviewed_book_title}
          </div>
          {review.reviewed_book_authors && (
            <div className="mt-1 text-sm font-medium text-amber-900">
              {t("review.bookAuthor")}: {review.reviewed_book_authors}
            </div>
          )}
        </div>
      ) : (
        <h3 className="mb-2 text-[17px] font-semibold leading-snug text-[#0F172A]">
          {review.review_title}
        </h3>
      )}

      {/* 书评标题（解析出书名时作为副信息展示） */}
      {review.reviewed_book_title && (
        <p className="mb-2 text-[14px] leading-relaxed text-[#374151]">
          {review.review_title}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-[14px]">
        {review.reviewer && (
          <span className="text-[#4B5563]">
            {t("review.reviewer")}: {review.reviewer}
          </span>
        )}
        {review.url && (
          <a
            href={review.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-3 py-1 text-[13px] font-semibold text-[#0369A1] hover:border-[#0284C7] hover:text-[#075985]"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            {review.doi ? "DOI" : "Link"}
          </a>
        )}
      </div>
    </article>
  );
}
