"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n, type DictKey } from "@/lib/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";

const LINKS: { href: string; key: DictKey }[] = [
  { href: "/", key: "nav.home" },
  { href: "/pragmatics", key: "nav.pragmatics" },
  { href: "/translation", key: "nav.translation" },
  { href: "/crossover", key: "nav.crossover" },
  { href: "/book-reviews", key: "nav.bookReviews" },
  { href: "/journals", key: "nav.journals" },
];

export function Navbar() {
  const { t } = useI18n();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3">
        <Link href="/" className="flex items-center gap-3">
          {/* 极简几何线框符号 [P/T] */}
          <span className="font-mono text-sm font-medium tracking-tight text-ink">
            [P/T]
          </span>
          <span className="text-[16px] font-semibold tracking-tight text-ink">
            PragTrans Hub
          </span>
          <span className="rounded-sm border border-hairline px-1.5 py-0.5 font-mono text-[10px] leading-none text-slate-500">
            v1.0
          </span>
        </Link>

        <nav className="flex flex-1 flex-wrap items-center gap-1">
          {LINKS.map((l) => {
            const active =
              l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`px-3 py-1.5 text-[14px] font-medium tracking-wide transition-colors ${
                  active
                    ? "font-semibold text-ink"
                    : "text-[#4B5563] hover:text-ink"
                }`}
              >
                {t(l.key)}
              </Link>
            );
          })}
        </nav>

        <LanguageSwitcher />
      </div>
    </header>
  );
}
