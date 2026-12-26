"use client";

import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import type { BookReview, Field, Tier } from "@/lib/types";
import { useI18n, type DictKey } from "@/lib/i18n";
import { fieldTheme } from "@/lib/theme";
import { TierBadge } from "./Badges";
import { ReviewList } from "./ReviewList";

type FieldTab = "translation" | "pragmatics" | "all";

// 完整 class 字符串，确保 Tailwind 内容扫描能识别任意值
const TABS: {
  key: FieldTab;
  label: DictKey;
  soft: string;
  deep: string;
  activeClass: string;
  bar: string;
}[] = [
  {
    key: "translation",
    label: "review.tabTranslation",
    soft: "bg-[#F5EAE4]",
    deep: "text-[#92563F]",
    activeClass: "bg-[#F5EAE4] text-[#92563F] shadow-[inset_0_-2px_0_0_#C47C60]",
    bar: "#C47C60",
  },
  {
    key: "pragmatics",
    label: "review.tabPragmatics",
    soft: "bg-[#E7EFEB]",
    deep: "text-[#365E59]",
    activeClass: "bg-[#E7EFEB] text-[#365E59] shadow-[inset_0_-2px_0_0_#527C78]",
    bar: "#527C78",
  },
  {
    key: "all",
    label: "review.tabAll",
    soft: "bg-[#E9EEF3]",
    deep: "text-[#49647D]",
    activeClass: "bg-[#E9EEF3] text-[#49647D] shadow-[inset_0_-2px_0_0_#7189A2]",
    bar: "#7189A2",
  },
];

export interface RadarRow {
  journalName: string;
  tier: Tier;
  field: Field;
  count: number;
  yearlyAvg: string;
  issueAvg: string;
  cnCount: number;
  cnShare: string;
}

/** 按期刊汇总投稿雷达统计，默认按收录书评数降序 */
export function buildRadarRows(reviews: BookReview[]): RadarRow[] {
  const groups = new Map<string, BookReview[]>();
  for (const r of reviews) {
    const name = r.journals?.name;
    if (!name) continue; // LINGUIST List 书评无期刊归属，不进统计表
    const list = groups.get(name) ?? [];
    list.push(r);
    groups.set(name, list);
  }

  const rows: RadarRow[] = [];
  groups.forEach((list, journalName) => {
    const count = list.length;
    const years = new Set(
      list
        .map((r) => r.publication_date?.slice(0, 4))
        .filter((y): y is string => Boolean(y))
    );
    const yearlyAvg = (count / Math.max(years.size, 1)).toFixed(1);

    // 期均：按不重复 year + volume + issue 组合数；无卷期数据则显示 —
    const hasVolumeIssue = list.some((r) => r.volume || r.issue);
    const issueKeys = new Set(
      list.map(
        (r) =>
          `${r.publication_date?.slice(0, 4) ?? ""}|${r.volume ?? ""}|${r.issue ?? ""}`
      )
    );
    const issueAvg = hasVolumeIssue
      ? (count / Math.max(issueKeys.size, 1)).toFixed(1)
      : "—";

    const cnCount = list.filter((r) => r.is_cn_author).length;
    rows.push({
      journalName,
      tier: list[0].journals!.tier,
      field: list[0].journals!.field,
      count,
      yearlyAvg,
      issueAvg,
      cnCount,
      cnShare: `${Math.round((cnCount / count) * 100)}%`,
    });
  });

  return rows.sort(
    (a, b) => b.count - a.count || a.journalName.localeCompare(b.journalName)
  );
}

export function BookReviewHub({ reviews }: { reviews: BookReview[] }) {
  const { t } = useI18n();
  const [tab, setTab] = useState<FieldTab>("translation");
  const [selectedJournal, setSelectedJournal] = useState<string | null>(null);
  const [cnOnly, setCnOnly] = useState(false);

  const activeTab = TABS.find((x) => x.key === tab)!;
  const barColor = activeTab.bar;

  // 第一层：学科切换 Tab 联动
  const fieldReviews = useMemo(() => {
    if (tab === "all") return reviews;
    return reviews.filter((r) => r.journals?.field === tab);
  }, [reviews, tab]);

  // 第二层：投稿雷达统计（随学科 Tab 联动，不受行选择 / CN 开关影响）
  const radarRows = useMemo(() => buildRadarRows(fieldReviews), [fieldReviews]);

  // 第三层：书评文献流（再叠加期刊行筛选与 CN 开关）
  const feed = useMemo(() => {
    let list = fieldReviews;
    if (selectedJournal) {
      list = list.filter((r) => r.journals?.name === selectedJournal);
    }
    if (cnOnly) {
      list = list.filter((r) => r.is_cn_author);
    }
    return list;
  }, [fieldReviews, selectedJournal, cnOnly]);

  const switchTab = (next: FieldTab) => {
    setTab(next);
    setSelectedJournal(null); // 切换学科后清除旧期刊筛选，避免空列表
  };

  const toggleJournal = (name: string) =>
    setSelectedJournal((prev) => (prev === name ? null : name));

  return (
    <div className="space-y-8">
      {/* ── 第一层：学科切换 Tab ─────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-2 border-b border-hairline pb-3">
        {TABS.map((item) => {
          const on = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => switchTab(item.key)}
              aria-pressed={on}
              className={`rounded-md px-4 py-2 text-[14px] font-semibold transition-colors ${
                on
                  ? item.activeClass
                  : "bg-surface text-muted hover:bg-paper hover:text-ink"
              }`}
            >
              {t(item.label)}
            </button>
          );
        })}
      </div>

      {/* ── 第二层：书评发表统计表（投稿雷达） ───────────────────────── */}
      <section className="rounded-lg border border-hairline bg-surface">
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-5 py-3.5"
          style={{ borderLeft: `3px solid ${barColor}` }}
        >
          <h2 className="text-[16px] font-bold text-ink">{t("review.radarTitle")}</h2>
          <div className="flex items-center gap-3">
            <span className="text-[12px] text-muted">{t("review.rowHint")}</span>
            {selectedJournal && (
              <button
                type="button"
                onClick={() => setSelectedJournal(null)}
                className="inline-flex items-center gap-1 rounded border border-hairline px-2 py-0.5 text-[12px] font-semibold text-muted hover:border-[#527C78] hover:text-[#365E59]"
              >
                <X className="h-3 w-3" aria-hidden />
                {t("review.allJournals")}
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-hairline bg-paper text-[12px] font-semibold text-muted">
                <th className="px-5 py-2.5 font-semibold">{t("review.colJournal")}</th>
                <th className="px-3 py-2.5 font-semibold">{t("review.colTier")}</th>
                <th className="px-3 py-2.5 text-right font-semibold">{t("review.colCount")}</th>
                <th className="px-3 py-2.5 text-right font-semibold">{t("review.colYearlyAvg")}</th>
                <th className="px-3 py-2.5 text-right font-semibold">{t("review.colIssueAvg")}</th>
                <th className="px-5 py-2.5 text-right font-semibold">{t("review.colCn")}</th>
              </tr>
            </thead>
            <tbody>
              {radarRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-muted">
                    {t("common.empty")}
                  </td>
                </tr>
              ) : (
                radarRows.map((row) => {
                  const on = selectedJournal === row.journalName;
                  const th = fieldTheme(row.field);
                  return (
                    <tr
                      key={row.journalName}
                      onClick={() => toggleJournal(row.journalName)}
                      className={`cursor-pointer border-b border-hairline last:border-b-0 transition-colors ${
                        on ? activeTab.soft : "hover:bg-paper"
                      }`}
                    >
                      <td className="px-5 py-2.5">
                        <span className={`journal-name text-[14.5px] ${th.accent}`}>
                          {row.journalName}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <TierBadge tier={row.tier} />
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-[13.5px] font-semibold text-ink">
                        {row.count}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-[13.5px] text-muted">
                        {row.yearlyAvg}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-[13.5px] text-muted">
                        {row.issueAvg}
                      </td>
                      <td className="px-5 py-2.5 text-right font-mono text-[13.5px] text-muted">
                        <span className="font-semibold text-ink">{row.cnCount}</span> (
                        {row.cnShare})
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <p className="border-t border-hairline px-5 py-2.5 text-right text-[11.5px] leading-relaxed text-muted">
          {t("review.radarNote")}
        </p>
      </section>

      {/* ── 第三层：书评文献流 + 范本筛选 ─────────────────────────────── */}
      <section>
        <div
          className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-3"
          style={{ borderLeft: `3px solid ${barColor}`, paddingLeft: "12px" }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-[16px] font-bold text-ink">{t("review.feedTitle")}</h2>
            <span className="font-mono text-[12.5px] text-muted">
              {feed.length} {t("filters.resultCount")}
            </span>
            {selectedJournal && (
              <span className="inline-flex items-center gap-1 rounded bg-paper px-2 py-0.5 text-[12px] text-muted">
                {t("review.filteredBy")}:
                <span className="journal-name font-semibold text-ink">
                  {selectedJournal}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedJournal(null)}
                  aria-label={t("review.clearJournal")}
                  className="ml-0.5 text-muted hover:text-ink"
                >
                  <X className="h-3 w-3" aria-hidden />
                </button>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setCnOnly((v) => !v)}
            aria-pressed={cnOnly}
            className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-[13px] font-semibold transition-colors ${
              cnOnly
                ? "border-[#527C78] bg-[#E7EFEB] text-[#365E59]"
                : "border-hairline bg-surface text-ink hover:border-[#527C78]"
            }`}
          >
            <span
              className={`inline-flex h-4 w-4 items-center justify-center rounded border ${
                cnOnly
                  ? "border-[#527C78] bg-[#527C78] text-white"
                  : "border-hairline bg-surface"
              }`}
            >
              {cnOnly && <Check className="h-3 w-3" aria-hidden />}
            </span>
            {t("review.cnOnly")}
          </button>
        </div>

        <ReviewList reviews={feed} />
      </section>
    </div>
  );
}
