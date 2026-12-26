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
        // 暖纸白 + 低饱和学科色：页面底 / 纯白表面 / 深墨灰 / 次要灰 / 细分割线
        paper: "#F5F3ED",
        surface: "#FFFFFF",
        ink: "#25313A",
        muted: "#66717B",
        hairline: "#E5E4DE",
        ivory: "#F8F8F6",
        charcoal: "#25313A",
        // 兼容二级页面既有 class 名，统一映射到墨灰与学科灰绿
        brand: {
          DEFAULT: "#25313A",
          dark: "#25313A",
          light: "#527C78",
        },
        field: {
          pragmatics: "#527C78",
          translation: "#C47C60",
          both: "#7189A2",
        },
      },
    },
  },
  plugins: [],
};

export default config;
