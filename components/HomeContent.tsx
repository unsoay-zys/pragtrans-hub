"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import type { Article } from "@/lib/types";
import { useI18n } from "@/lib/i18n";
import { ArticleCard } from "./ArticleCard";

interface HomeContentProps {
  featured: Article[];
  pragmatics: Article[];
  translation: Article[];
}

export function HomeContent({
  featured,
  pragmatics,
  translation,
}: HomeContentProps) {
  const { t } = useI18n();

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="rounded-xl bg-gradient-to-r from-brand to-brand-light px-6 py-10 text-white shadow-md">
        <h1 className="text-3xl font-bold tracking-wide">PragTrans Hub</h1>
        <p className="mt-2 text-white/85">{t("home.tagline")}</p>
      </section>

      {/* 本周精读 / 推荐 */}
      <section>
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-brand">
          <Sparkles className="h-5 w-5 text-amber-500" aria-hidden />
          {t("home.featured")}
        </h2>
        {featured.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
            {t("home.noFeatured")}
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {featured.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        )}
      </section>

      {/* 双栏：语用学 / 翻译学 最新 10 篇 */}
      <section className="grid gap-8 lg:grid-cols-2">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="border-l-4 border-field-pragmatics pl-3 text-lg font-bold text-slate-900">
              {t("home.latestPragmatics")}
            </h2>
            <Link
              href="/pragmatics"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-light hover:underline"
            >
              {t("home.viewAll")}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <div className="space-y-4">
            {pragmatics.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
            {pragmatics.length === 0 && (
              <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                {t("common.empty")}
              </p>
            )}
          </div>
        </div>

        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="border-l-4 border-field-translation pl-3 text-lg font-bold text-slate-900">
              {t("home.latestTranslation")}
            </h2>
            <Link
              href="/translation"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-light hover:underline"
            >
              {t("home.viewAll")}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <div className="space-y-4">
            {translation.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
            {translation.length === 0 && (
              <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                {t("common.empty")}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
