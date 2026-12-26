"use client";

import type { Field } from "@/lib/types";
import { useI18n, type DictKey } from "@/lib/i18n";
import { fieldTheme } from "@/lib/theme";

/** 页头：标题 + 简介 + 学科色竖线（UI 文案走三态语言，学术元数据不在此列） */
export function PageHeader({
  titleKey,
  descKey,
  accentField,
}: {
  titleKey: DictKey;
  descKey?: DictKey;
  accentField?: Field;
}) {
  const { t } = useI18n();
  const th = accentField ? fieldTheme(accentField) : null;
  return (
    <div className="mb-6">
      <h1
        className={`flex items-center gap-3 text-[28px] font-bold text-ink ${
          th ? th.deep : ""
        }`}
      >
        {th && (
          <span className={`inline-block h-7 w-[3px] ${th.bar}`} aria-hidden />
        )}
        {t(titleKey)}
      </h1>
      {descKey && (
        <p className="mt-1.5 text-[15px] leading-relaxed text-muted">
          {t(descKey)}
        </p>
      )}
    </div>
  );
}
