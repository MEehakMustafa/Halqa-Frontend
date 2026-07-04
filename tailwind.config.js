/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        background: "#0D0F12",
        surface: "#161920",
        raised: "#1E2330",
        border: "#2A2F3E",
        primary: { DEFAULT: "#6C8EFF", hover: "#8AA4FF" },
        accent: "#4ECBA3",
        "text-primary": "#F0F2F8",
        "text-secondary": "#8B92A8",
        "text-muted": "#555D72",
        error: "#FF6B6B",
        success: "#4ECBA3",
        warning: "#FFB547",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
