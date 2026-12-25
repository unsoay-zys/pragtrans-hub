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
      {/* ── 首屏 Hero：强对比深色建筑封面 ─────────────────────────────── */}
      <section className="relative -mx-4 -mt-8 flex min-h-[460px] items-center overflow-hidden bg-charcoal sm:min-h-[520px]">
        {/* 背景图 object-cover */}
        <img
          src="/hero-bg.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* 深灰青色半透明渐变遮罩：保证象牙白文字高对比度 */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(105deg, rgba(11,18,22,0.92) 0%, rgba(15,27,32,0.80) 45%, rgba(12,22,26,0.62) 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(15,18,21,0.72) 0%, rgba(15,18,21,0) 40%)",
          }}
        />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-10 px-6 py-16 lg:flex-row lg:items-center">
          {/* 左侧极简留白：几何无衬线粗体 Prag + 斜体衬线 Trans + 右上微缩上标 HUB */}
          <div className="flex items-start">
            <h1 className="flex items-start leading-none text-ivory">
              <span className="font-sans text-[clamp(4rem,10vw,7.5rem)] font-extrabold tracking-[-0.055em]">
                Prag
              </span>
              <span className="font-serif text-[clamp(4rem,10vw,7.5rem)] font-normal italic tracking-[-0.02em]">
                Trans
              </span>
              <sup className="ml-2 mt-3 font-mono text-[10px] font-medium tracking-[0.28em] text-ivory/65">
                HUB
              </sup>
            </h1>
          </div>

          {/* 右侧半透明深色毛玻璃 3 格精密状态栏（1px 细白半透明边框） */}
          <div className="grid w-full grid-cols-3 divide-x divide-white/15 border border-white/20 bg-charcoal/45 backdrop-blur-md lg:w-[460px]">
            <div className="px-4 py-5">
              <div className="font-mono text-2xl font-medium text-ivory">25</div>
              <div className="mt-2 font-mono text-[9px] tracking-[0.14em] text-ivory/55">
                CORE JOURNALS
              </div>
              <div className="mt-0.5 text-[10px] text-ivory/45">核心期刊</div>
            </div>
            <div className="px-4 py-5">
              <div className="flex items-center gap-1.5 font-mono text-sm text-ivory">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span>{syncDate}</span>
              </div>
              <div className="mt-2 font-mono text-[9px] tracking-[0.14em] text-ivory/55">
                LATEST SYNC
              </div>
              <div className="mt-0.5 text-[10px] text-ivory/45">每日同步</div>
            </div>
            <div className="px-4 py-5">
              <div className="font-mono text-[11px] font-medium leading-tight tracking-wider text-ivory">
                OPENALEX CLOUD
              </div>
              <div className="mt-2 font-mono text-[9px] tracking-[0.14em] text-ivory/55">
                LIVE API
              </div>
              <div className="mt-0.5 text-[10px] text-ivory/45">
                全自动云端对接
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 本周精读 · 推荐：单行白底圆角细条，微微上跨 Hero 底边 ────────── */}
      <section className="relative z-10 mx-auto -mt-6 max-w-7xl px-4">
        <div className="my-8 flex flex-wrap items-center justify-between gap-3 rounded-md border border-hairline bg-white px-6 py-4">
          <div className="flex min-w-0 items-center gap-4">
            <span className="shrink-0 font-mono text-[10px] font-medium tracking-[0.16em] text-ink">
              {lang === "en" ? "FEATURED THIS WEEK" : "本周精读 · FEATURED"}
            </span>
            <span className="h-3 w-px bg-hairline" aria-hidden />
            {featured.length > 0 ? (
              <a
                href={featured[0].url ?? `https://doi.org/${featured[0].doi}`}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate font-serif text-[16px] italic text-ink/85 transition-colors hover:text-ink"
              >
                {featured[0].title}
                {featured.length > 1 && (
                  <span className="ml-2 font-mono text-[10px] not-italic text-muted">
                    +{featured.length - 1}
                  </span>
                )}
              </a>
            ) : (
              <span className="truncate text-xs text-muted">
                {t("home.noFeatured")}
              </span>
            )}
          </div>
          <span className="shrink-0 font-mono text-[10px] tracking-[0.12em] text-muted">
            {String(featured.length).padStart(2, "0")} SELECTED
          </span>
        </div>
      </section>

      {/* ── 下半区：去边框杂志双栏（语用学 & 翻译学）────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 pb-4">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <div className="mb-6 flex items-center justify-between border-b border-hairline pb-3">
              <h2 className="flex items-center gap-3 text-[13px] font-semibold tracking-[0.06em] text-ink">
                <span className="inline-block h-5 w-[2px] bg-ink" aria-hidden />
                {colLabel("01", "语用学", "PRAGMATICS")}
              </h2>
              <Link
                href="/pragmatics"
                className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.12em] text-muted transition-colors hover:text-ink"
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
                <p className="py-8 text-xs text-muted">{t("common.empty")}</p>
              )}
            </div>
          </div>

          <div>
            <div className="mb-6 flex items-center justify-between border-b border-hairline pb-3">
              <h2 className="flex items-center gap-3 text-[13px] font-semibold tracking-[0.06em] text-ink">
                <span className="inline-block h-5 w-[2px] bg-ink" aria-hidden />
                {colLabel("02", "翻译学", "TRANSLATION")}
              </h2>
              <Link
                href="/translation"
                className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.12em] text-muted transition-colors hover:text-ink"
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
                <p className="py-8 text-xs text-muted">{t("common.empty")}</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
