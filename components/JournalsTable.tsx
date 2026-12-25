"use client";

import Link from "next/link";
import type { Journal } from "@/lib/types";
import { useI18n } from "@/lib/i18n";
import { FieldBadge, TierBadge } from "./Badges";

/** 期刊目录表：点击刊名跳转到对应学科的筛选结果 */
export function JournalsTable({ journals }: { journals: Journal[] }) {
  const { t } = useI18n();

  const fieldHref = (j: Journal): string => {
    if (j.field === "pragmatics") return `/pragmatics?journal=${j.id}`;
    if (j.field === "translation") return `/translation?journal=${j.id}`;
    return "/crossover";
  };
  const fieldLabel = (f: Journal["field"]) =>
    f === "pragmatics"
      ? t("field.pragmatics")
      : f === "translation"
        ? t("field.translation")
        : t("field.both");

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-[14px]">
        <thead className="bg-brand text-white">
          <tr>
            <th className="px-4 py-3 font-semibold">{t("journals.colName")}</th>
            <th className="px-4 py-3 font-semibold">{t("journals.colIssn")}</th>
            <th className="px-4 py-3 font-semibold">
              {t("journals.colField")}
            </th>
            <th className="px-4 py-3 font-semibold">{t("journals.colTier")}</th>
            <th className="px-4 py-3 font-semibold">
              {t("journals.colPublisher")}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {journals.map((j) => (
            <tr key={j.id} className="hover:bg-slate-50">
              <td className="px-4 py-3">
                <Link
                  href={fieldHref(j)}
                  className="journal-name text-[14px] hover:underline"
                >
                  {j.name}
                </Link>
              </td>
              <td className="px-4 py-3 font-mono text-[13px] text-[#4B5563]">
                {j.issn ?? "—"}
                {j.eissn && (
                  <span className="text-[#9CA3AF]"> / {j.eissn}</span>
                )}
              </td>
              <td className="px-4 py-3">
                <FieldBadge field={j.field} label={fieldLabel(j.field)} />
              </td>
              <td className="px-4 py-3">
                <TierBadge tier={j.tier} />
              </td>
              <td className="px-4 py-3 text-[14px] text-[#4B5563]">
                {j.publisher ?? "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-slate-100 px-4 py-2.5 text-[13px] leading-relaxed text-[#4B5563]">
        {t("journals.tierNote")}
      </p>
    </div>
  );
}
