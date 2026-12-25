import type { Field, Tier } from "@/lib/types";

/** JCR 分区徽章：明亮清爽配色，清晰可读 */
export function TierBadge({ tier }: { tier?: Tier }) {
  if (!tier) return null;
  const styles: Record<Tier, string> = {
    Q1: "bg-[#D1FAE5] text-[#047857] ring-1 ring-inset ring-[#A7F3D0]", // 明亮翡翠绿
    Q2: "bg-[#DBEAFE] text-[#0369A1] ring-1 ring-inset ring-[#BFDBFE]", // 明亮天蓝
    Q3: "bg-[#FEF3C7] text-[#B45309] ring-1 ring-inset ring-[#FDE68A]", // 明亮琥珀黄
    Q4: "bg-[#E2E8F0] text-[#475569] ring-1 ring-inset ring-[#CBD5E1]", // 柔和灰蓝
    "A&HCI": "bg-[#EDE9FE] text-[#6D28D9] ring-1 ring-inset ring-[#DDD6FE]", // 优雅浅紫
    ESCI: "bg-[#E0F2FE] text-[#0E7490] ring-1 ring-inset ring-[#BAE6FD]", // 清亮青蓝（ESCI，无 JCR 分区）
  };
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 font-sans text-[11px] font-semibold leading-tight tracking-wide ${styles[tier]}`}
      title={
        tier === "A&HCI"
          ? "仅被 A&HCI 收录，该版 JCR 无分区"
          : tier === "ESCI"
            ? "仅被 ESCI 收录，该版 JCR 无分区"
            : `JCR 分区 ${tier}（2025 JCR）`
      }
    >
      {tier}
    </span>
  );
}

/** 学科徽章：明亮清晰 */
export function FieldBadge({ field, label }: { field: Field; label: string }) {
  const styles: Record<Field, string> = {
    pragmatics: "bg-[#E0F2FE] text-[#0369A1]",
    translation: "bg-[#E0E7FF] text-[#4338CA]",
    both: "bg-[#EDE9FE] text-[#6D28D9]",
  };
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 font-sans text-[11px] font-semibold leading-tight tracking-wide ${styles[field]}`}
    >
      {label}
    </span>
  );
}
