"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { t, lang } = useI18n();
  const en = lang === "en";

  return (
    <footer className="mt-16 bg-charcoal text-ivory">
      {/* 通栏深色收尾区：两个细框快捷入口卡片 */}
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/book-reviews"
            className="group flex flex-col justify-between border border-white/15 px-7 py-8 transition-colors hover:border-white/40"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.16em] text-ivory/45">
                01 / REVIEWS
              </span>
              <ArrowUpRight
                className="h-4 w-4 text-ivory/50 transition-colors group-hover:text-ivory"
                aria-hidden
              />
            </div>
            <div className="mt-8">
              <div className="font-sans text-2xl font-semibold text-ivory">
                {en ? "Book Reviews" : "书评广场"}
              </div>
              <div className="mt-1 font-mono text-[10px] tracking-[0.18em] text-ivory/50">
                BOOK REVIEWS
              </div>
            </div>
          </Link>

          <Link
            href="/journals"
            className="group flex flex-col justify-between border border-white/15 px-7 py-8 transition-colors hover:border-white/40"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.16em] text-ivory/45">
                02 / INDEX
              </span>
              <ArrowUpRight
                className="h-4 w-4 text-ivory/50 transition-colors group-hover:text-ivory"
                aria-hidden
              />
            </div>
            <div className="mt-8">
              <div className="font-sans text-2xl font-semibold text-ivory">
                {en ? "25 Journals" : "25 本期刊目录"}
              </div>
              <div className="mt-1 font-mono text-[10px] tracking-[0.18em] text-ivory/50">
                JOURNAL INDEX
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* 极简版权与技术栈小字 */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-6 text-[12.5px] tracking-wide text-ivory/60 sm:flex-row sm:items-center">
          <span>© 2026 PragTrans Hub · {t("footer.madeFor")}</span>
          <span>NEXT.JS · SUPABASE · {t("footer.dataSource")}</span>
        </div>
      </div>
    </footer>
  );
}
