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
    <div className="flex items-center gap-1 rounded-full bg-white/10 p-1">
      <Languages className="ml-1 h-4 w-4 text-white/70" aria-hidden />
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          onClick={() => setLang(o.value)}
          aria-pressed={lang === o.value}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
            lang === o.value
              ? "bg-white text-brand shadow"
              : "text-white/80 hover:bg-white/10"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
