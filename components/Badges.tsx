import type { Field, Tier } from "@/lib/types";

/** 等级徽章：T1 红 / T2 琥珀 / T3 灰蓝（实色，高饱和） */
export function TierBadge({ tier }: { tier?: Tier }) {
  if (!tier) return null;
  const styles: Record<Tier, string> = {
    T1: "bg-red-600",
    T2: "bg-amber-600",
    T3: "bg-slate-500",
  };
  return (
    <span
      className={`inline-block rounded px-1.5 py-0.5 text-[11px] font-bold leading-none text-white ${styles[tier]}`}
    >
      {tier}
    </span>
  );
}

/** 学科徽章 */
export function FieldBadge({ field, label }: { field: Field; label: string }) {
  const styles: Record<Field, string> = {
    pragmatics: "bg-field-pragmatics",
    translation: "bg-field-translation",
    both: "bg-indigo-600",
  };
  return (
    <span
      className={`inline-block rounded px-1.5 py-0.5 text-[11px] font-bold leading-none text-white ${styles[field]}`}
    >
      {label}
    </span>
  );
}
