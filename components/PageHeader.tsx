"use client";

import { useI18n, type DictKey } from "@/lib/i18n";

/** 页头：标题 + 简介（UI 文案走三态语言，学术元数据不在此列） */
export function PageHeader({
  titleKey,
  descKey,
}: {
  titleKey: DictKey;
  descKey?: DictKey;
}) {
  const { t } = useI18n();
  return (
    <div className="mb-6">
      <h1 className="text-[28px] font-bold text-brand">{t(titleKey)}</h1>
      {descKey && (
        <p className="mt-1.5 text-[15px] leading-relaxed text-[#4B5563]">
          {t(descKey)}
        </p>
      )}
    </div>
  );
}
