import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // Inter：正文 / UI；Instrument Serif：学术标题与主标斜体点缀；JetBrains Mono：数字 / 日期 / 徽章
        sans: [
          "Inter",
          "PingFang SC",
          "Microsoft YaHei",
          "Hiragino Sans GB",
          "Noto Sans CJK SC",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        serif: ["'Instrument Serif'", "Georgia", "serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        // 建筑极简 × 典藏期刊：雪花白 / 深炭黑 / 辅助灰 / 极细分割线
        paper: "#FAFAFA",
        ink: "#111315",
        muted: "#6B7280",
        hairline: "#E5E7EB",
        ivory: "#F8F8F6",
        charcoal: "#0F1215",
        // 兼容二级页面既有 class 名，统一映射到炭黑灰阶
        brand: {
          DEFAULT: "#111315",
          dark: "#0F1215",
          light: "#374151",
        },
        field: {
          pragmatics: "#3F4A5A",
          translation: "#4B5E5A",
          both: "#4B4D63",
        },
      },
    },
  },
  plugins: [],
};

export default config;
