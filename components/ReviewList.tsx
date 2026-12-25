"use client";

import type { BookReview } from "@/lib/types";
import { useI18n } from "@/lib/i18n";
import { ReviewCard } from "./ReviewCard";

export function ReviewList({ reviews }: { reviews: BookReview[] }) {
  const { t } = useI18n();
  if (reviews.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-[15px] text-[#4B5563]">
        {t("common.noResults")}
      </p>
    );
  }
  return (
    <div className="space-y-4">
      {reviews.map((r) => (
        <ReviewCard key={r.id} review={r} />
      ))}
    </div>
  );
}
