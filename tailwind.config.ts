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
      colors: {
        // 主色：深海洋蓝（已验证配色方案的页头蓝）
        brand: {
          DEFAULT: "#0e3a5c",
          dark: "#0a2c46",
          light: "#155a8a",
        },
        field: {
          pragmatics: "#7c3aed", // 语用学：紫
          translation: "#0d9488", // 翻译学：青
        },
      },
    },
  },
  plugins: [],
};

export default config;
