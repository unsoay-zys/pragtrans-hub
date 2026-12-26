import type { Field } from "./types";

/** 全站统一学科强调色（低饱和暖调）：
 *  语用学 = 灰绿 #527C78 · 翻译学 = 陶土橙 #C47C60 · 交叉 = 雾霾蓝 #7189A2
 *  以完整 class 字符串保存，确保 Tailwind 内容扫描能识别任意值。 */
export const FIELD_THEME: Record<
  Field,
  {
    accent: string;
    bar: string;
    soft: string;
    deep: string;
    link: string;
  }
> = {
  pragmatics: {
    accent: "text-[#527C78]",
    bar: "bg-[#527C78]",
    soft: "bg-[#E7EFEB]",
    deep: "text-[#365E59]",
    link: "text-[#527C78] hover:text-[#365E59]",
  },
  translation: {
    accent: "text-[#C47C60]",
    bar: "bg-[#C47C60]",
    soft: "bg-[#F5EAE4]",
    deep: "text-[#92563F]",
    link: "text-[#C47C60] hover:text-[#92563F]",
  },
  both: {
    accent: "text-[#7189A2]",
    bar: "bg-[#7189A2]",
    soft: "bg-[#E9EEF3]",
    deep: "text-[#49647D]",
    link: "text-[#7189A2] hover:text-[#49647D]",
  },
};

export function fieldTheme(field?: Field | null) {
  return FIELD_THEME[field ?? "both"];
}
