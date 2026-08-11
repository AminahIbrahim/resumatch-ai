import type { Config } from "tailwindcss";

// Design language: a resume being marked up with real highlighters on a
// dark desk. Charcoal surfaces stand in for the page; matched keywords get
// the yellow highlighter, gaps get the coral pen, the score reads like a
// grader's stamp in mint ink.
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0F1013",
          900: "#16171B",
          850: "#1B1C21",
          800: "#1D1F25",
          700: "#24262E",
          600: "#33353F",
          500: "#4A4D5A",
        },
        paper: {
          100: "#ECEDF0",
          300: "#C7C9D3",
          500: "#9A9CA8",
        },
        marker: {
          yellow: "#F5D742",
          "yellow-dim": "#403B1E",
          coral: "#FF6B6B",
          "coral-dim": "#3A2323",
          mint: "#5EEAD4",
          "mint-dim": "#1B3733",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        "fill-arc": {
          "0%": { strokeDashoffset: "var(--circumference)" },
          "100%": { strokeDashoffset: "var(--offset)" },
        },
        "rise-in": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        scan: "scan 2.4s ease-in-out infinite",
        "fill-arc": "fill-arc 1.1s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        "rise-in": "rise-in 0.4s ease-out forwards",
      },
    },
  },
  plugins: [],
};

export default config;
