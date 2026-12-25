"use client";

import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="mt-16 bg-brand-dark py-8 text-white/80">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-4 text-center text-sm">
        <span className="font-semibold text-white">PragTrans Hub</span>
        <span>{t("footer.madeFor")}</span>
        <span className="text-white/60">{t("footer.dataSource")}</span>
      </div>
    </footer>
  );
}
