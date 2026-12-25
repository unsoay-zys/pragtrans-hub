import type { Field, Tier } from "@/lib/types";

/** 等级徽章：低饱和典藏配色，等宽字体 */
export function TierBadge({ tier }: { tier?: Tier }) {
  if (!tier) return null;
  const styles: Record<Tier, string> = {
    T1: "bg-[#F6E6E4] text-[#9C3D34]", // 极淡粉红底 + 砖红字
    T2: "bg-[#F2ECE1] text-[#8B6B3D]", // 极淡沙色底 + 赭石字
    T3: "bg-[#EAECEE] text-[#5A626B]", // 浅灰底 + 石板字
  };
  return (
    <span
      className={`inline-block rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none tracking-wider ${styles[tier]}`}
    >
      {tier}
    </span>
  );
}

/** 学科徽章：低饱和细框 */
export function FieldBadge({ field, label }: { field: Field; label: string }) {
  const styles: Record<Field, string> = {
    pragmatics: "bg-[#ECEAF2] text-[#5B4C7A]",
    translation: "bg-[#E6EFED] text-[#355E58]",
    both: "bg-[#ECEEF3] text-[#434B63]",
  };
  return (
    <span
      className={`inline-block rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none tracking-wider ${styles[field]}`}
    >
      {label}
    </span>
  );
}
