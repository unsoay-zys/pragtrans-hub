"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap } from "lucide-react";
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
    <header className="sticky top-0 z-50 bg-brand text-white shadow-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <GraduationCap className="h-6 w-6" aria-hidden />
          <span className="text-lg font-bold tracking-wide">PragTrans Hub</span>
        </Link>

        <nav className="flex flex-1 flex-wrap items-center gap-1">
          {LINKS.map((l) => {
            const active =
              l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-white/20 text-white"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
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
