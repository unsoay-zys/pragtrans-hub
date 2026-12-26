"use client";

import { useI18n, type Lang } from "@/lib/i18n";

const OPTIONS: { value: Lang; label: string }[] = [
  { value: "zh", label: "中文" },
  { value: "en", label: "EN" },
  { value: "dual", label: "双语" },
];

export function LanguageSwitcher() {
  const { lang, setLang } = useI18n();
  return (
    <div className="flex shrink-0 items-center gap-0.5 rounded-sm border border-hairline px-0.5 py-0.5">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          onClick={() => setLang(o.value)}
          aria-pressed={lang === o.value}
          className={`whitespace-nowrap rounded-sm px-1.5 py-0.5 text-xs font-medium transition-colors ${
            lang === o.value
              ? "bg-ink text-ivory"
              : "text-muted hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
