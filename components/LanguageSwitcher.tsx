"use client";

import { useI18n, type Lang } from "@/lib/i18n";
import { Languages } from "lucide-react";

const OPTIONS: { value: Lang; label: string }[] = [
  { value: "zh", label: "中文" },
  { value: "en", label: "EN" },
  { value: "dual", label: "双语" },
];

export function LanguageSwitcher() {
  const { lang, setLang } = useI18n();
  return (
    <div className="flex items-center gap-1 rounded-sm border border-hairline px-1 py-0.5">
      <Languages className="ml-1 h-3.5 w-3.5 text-muted" aria-hidden />
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          onClick={() => setLang(o.value)}
          aria-pressed={lang === o.value}
          className={`rounded-sm px-2 py-1 font-mono text-[10px] font-medium tracking-wide transition-colors ${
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
