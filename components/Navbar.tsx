"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n, type DictKey } from "@/lib/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { InstitutionalAccessButton } from "./InstitutionalAccess";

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
    <header className="sticky top-0 z-50 border-b border-hairline bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-nowrap items-center gap-x-4 px-4 py-2.5">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          {/* 极简几何线框符号 [P/T] */}
          <span className="font-mono text-[13px] font-medium tracking-tight text-ink">
            [P/T]
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-ink whitespace-nowrap">
            PragTrans Hub
          </span>
        </Link>

        <nav className="flex flex-1 flex-nowrap items-center justify-end gap-0.5">
          {LINKS.map((l) => {
            const active =
              l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`whitespace-nowrap px-2 py-1.5 text-[13.5px] font-medium tracking-wide transition-colors ${
                  active
                    ? "font-semibold text-ink"
                    : "text-muted hover:text-ink"
                }`}
              >
                {t(l.key)}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <InstitutionalAccessButton />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}