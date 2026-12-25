"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
  const { t, lang } = useI18n();
  // 每日定时同步；此处展示当前同步日期（UTC ISO，服务端与客户端一致）
  const syncDate = new Date().toISOString().slice(0, 10).replace(/-/g, ".");

  const colLabel = (num: string, zh: string, en: string) =>
    lang === "en" ? `${num} / ${en}` : `${num} / ${zh} · ${en}`;
  const viewAll = lang === "en" ? "VIEW ALL" : "查看全部 VIEW ALL";

  return (
    <div>
      {/* ── 首屏 Hero：全宽通栏 + 压缩高度 + 深灰青半透明遮罩 ───────────── */}
      <section className="relative -mt-8 flex min-h-[270px] w-screen items-center overflow-hidden bg-slate-950/45 left-1/2 -translate-x-1/2">
        {/* 背景图 object-cover */}
        <img
          src="/hero-bg.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* 调浅的深灰青遮罩：微弱左右渐变，让建筑光影透出 */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(2,6,23,0.48) 0%, rgba(15,27,32,0.22) 55%, rgba(2,6,23,0.12) 100%)",
          }}
        />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-8 px-6 py-10 lg:flex-row lg:items-center">
          {/* 左侧主标：几何无衬线粗体 Prag + Instrument Serif 斜体 Trans（仅此一词）+ 紧贴右上角 HUB */}
          <div className="flex items-start">
            <h1 className="flex items-start leading-none text-ivory">
              <span className="font-sans text-5xl font-extrabold tracking-[-0.05em] sm:text-6xl">
                Prag
              </span>
              <span className="relative font-serif text-5xl font-normal italic tracking-[-0.02em] sm:text-6xl">
                Trans
                <sup className="absolute -right-7 top-0.5 font-mono text-[9px] font-medium tracking-[0.18em] text-ivory/75">
                  HUB
                </sup>
              </span>
            </h1>
          </div>

          {/* 右侧半透明深色毛玻璃 3 格精密状态栏（1px 细白半透明边框） */}
          <div className="grid w-full grid-cols-3 divide-x divide-white/15 border border-white/20 bg-slate-950/45 backdrop-blur-md lg:w-[440px]">
            <div className="px-4 py-4">
              <div className="font-mono text-2xl font-medium text-ivory">25</div>
              <div className="mt-2 font-mono text-[10px] tracking-[0.12em] text-ivory/80">
                CORE JOURNALS
              </div>
              <div className="mt-0.5 text-[11px] text-ivory/70">核心期刊</div>
            </div>
            <div className="px-4 py-4">
              <div className="flex items-center gap-1.5 font-mono text-sm text-ivory">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span>{syncDate}</span>
              </div>
              <div className="mt-2 font-mono text-[10px] tracking-[0.12em] text-ivory/80">
                LATEST SYNC
              </div>
              <div className="mt-0.5 text-[11px] text-ivory/70">每日同步</div>
            </div>
            <div className="px-4 py-4">
              <div className="font-mono text-xs font-medium leading-tight tracking-wider text-ivory">
                OPENALEX CLOUD
              </div>
              <div className="mt-2 font-mono text-[10px] tracking-[0.12em] text-ivory/80">
                LIVE API
              </div>
              <div className="mt-0.5 text-[11px] text-ivory/70">
                全自动云端对接
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 本周精读 · 推荐：单行白底圆角细条，负上边距压在 Hero 底边 ─────── */}
      <section className="relative z-10 mx-auto -mt-7 max-w-7xl px-4">
        <div className="my-8 flex flex-wrap items-center justify-between gap-3 rounded-md border border-hairline bg-white px-6 py-4 shadow-sm">
          <div className="flex min-w-0 items-center gap-4">
            <span className="shrink-0 text-[13px] font-bold tracking-[0.08em] text-ink">
              {lang === "en" ? "FEATURED THIS WEEK" : "本周精读 · FEATURED"}
            </span>
            <span className="h-3.5 w-px bg-hairline" aria-hidden />
            {featured.length > 0 ? (
              <a
                href={featured[0].url ?? `https://doi.org/${featured[0].doi}`}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate font-sans text-[15px] font-semibold text-[#0F172A] transition-colors hover:text-[#0284C7]"
              >
                {featured[0].title}
                {featured.length > 1 && (
                  <span className="ml-2 font-mono text-[11px] font-normal text-[#6B7280]">
                    +{featured.length - 1}
                  </span>
                )}
              </a>
            ) : (
              <span className="truncate text-sm text-[#4B5563]">
                {t("home.noFeatured")}
              </span>
            )}
          </div>
          <span className="shrink-0 font-mono text-[11px] tracking-[0.12em] text-[#6B7280]">
            {String(featured.length).padStart(2, "0")} SELECTED
          </span>
        </div>
      </section>

      {/* ── 下半区：去边框杂志双栏（语用学 & 翻译学）────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 pb-4">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <div className="mb-6 flex items-center justify-between border-b border-hairline pb-3">
              <h2 className="flex items-center gap-3 text-[14px] font-semibold tracking-[0.06em] text-ink">
                <span className="inline-block h-5 w-[2px] bg-ink" aria-hidden />
                {colLabel("01", "语用学", "PRAGMATICS")}
              </h2>
              <Link
                href="/pragmatics"
                className="inline-flex items-center gap-1 text-[13px] font-semibold tracking-wide text-[#0369A1] transition-colors hover:text-[#075985]"
              >
                {viewAll}
                <ArrowRight className="h-3 w-3" aria-hidden />
              </Link>
            </div>
            <div>
              {pragmatics.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
              {pragmatics.length === 0 && (
                <p className="py-8 text-sm text-[#4B5563]">{t("common.empty")}</p>
              )}
            </div>
          </div>

          <div>
            <div className="mb-6 flex items-center justify-between border-b border-hairline pb-3">
              <h2 className="flex items-center gap-3 text-[14px] font-semibold tracking-[0.06em] text-ink">
                <span className="inline-block h-5 w-[2px] bg-ink" aria-hidden />
                {colLabel("02", "翻译学", "TRANSLATION")}
              </h2>
              <Link
                href="/translation"
                className="inline-flex items-center gap-1 text-[13px] font-semibold tracking-wide text-[#4F46E5] transition-colors hover:text-[#4338CA]"
              >
                {viewAll}
                <ArrowRight className="h-3 w-3" aria-hidden />
              </Link>
            </div>
            <div>
              {translation.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
              {translation.length === 0 && (
                <p className="py-8 text-sm text-[#4B5563]">{t("common.empty")}</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
