"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Filter } from "lucide-react";
import type { Journal } from "@/lib/types";
import { useI18n, type DictKey } from "@/lib/i18n";

const TIERS = ["Q1", "Q2", "Q3", "Q4", "A&HCI", "ESCI"] as const;
const TIME_OPTIONS: { value: string; key: DictKey }[] = [
  { value: "all", key: "filters.tall" },
  { value: "7d", key: "filters.t7d" },
  { value: "30d", key: "filters.t30d" },
  { value: "90d", key: "filters.t90d" },
  { value: "ytd", key: "filters.tytd" },
];

interface FiltersProps {
  journals: Journal[];
  basePath: string; // 如 /pragmatics
  resultCount: number;
}

/** 频道页左侧筛选器：等级 / 时间范围 / 期刊（通过 URL query 驱动服务端过滤） */
export function Filters({ journals, basePath, resultCount }: FiltersProps) {
  const { t } = useI18n();
  const router = useRouter();
  const params = useSearchParams();

  const currentTier = params.get("tier") ?? "";
  const currentTime = params.get("time") ?? "all";
  const currentJournal = params.get("journal") ?? "";

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value && value !== "all") {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    const qs = next.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  };

  const selectCls =
    "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-[14px] text-slate-900 focus:border-brand-light focus:outline-none focus:ring-1 focus:ring-brand-light";

  return (
    <aside className="w-full shrink-0 rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:w-64">
      <div className="mb-4 flex items-center gap-2 text-[15px] font-bold text-brand">
        <Filter className="h-4 w-4" aria-hidden />
        {t("filters.tier")} / {t("filters.time")} / {t("filters.journal")}
      </div>

      <label className="mb-1.5 block text-[13px] font-semibold text-slate-600">
        {t("filters.tier")}
      </label>
      <select
        className={`${selectCls} mb-3`}
        value={currentTier}
        onChange={(e) => update("tier", e.target.value)}
      >
        <option value="">{t("filters.allTiers")}</option>
        {TIERS.map((tier) => (
          <option key={tier} value={tier}>
            {tier}
          </option>
        ))}
      </select>

      <label className="mb-1.5 block text-[13px] font-semibold text-slate-600">
        {t("filters.time")}
      </label>
      <select
        className={`${selectCls} mb-3`}
        value={currentTime}
        onChange={(e) => update("time", e.target.value)}
      >
        {TIME_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {t(o.key)}
          </option>
        ))}
      </select>

      <label className="mb-1.5 block text-[13px] font-semibold text-slate-600">
        {t("filters.journal")}
      </label>
      <select
        className={`${selectCls} mb-3`}
        value={currentJournal}
        onChange={(e) => update("journal", e.target.value)}
      >
        <option value="">{t("filters.allJournals")}</option>
        {journals.map((j) => (
          <option key={j.id} value={j.id}>
            [{j.tier}] {j.name}
          </option>
        ))}
      </select>

      <div className="border-t border-slate-100 pt-3 text-[14px] font-semibold text-brand">
        {resultCount} {t("filters.resultCount")}
      </div>
    </aside>
  );
}
