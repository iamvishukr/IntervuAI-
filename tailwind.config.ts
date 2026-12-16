import type { Config } from "tailwindcss";

/** Theme-aware colors come from CSS variables (see globals.css) so light/dark share one class set. */
const themed = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}", "./hooks/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: themed("canvas"),
        surface: themed("surface"),
        raised: themed("raised"),
        ink: themed("ink"),
        muted: themed("muted"),
        line: themed("line"),
        violet: { DEFAULT: "#8B5CF6", deep: "#7C3AED", soft: "#C4B5FD" },
        fuchsia: { DEFAULT: "#D946EF", deep: "#C026D3" },
        cyan: { DEFAULT: "#22D3EE", deep: "#0891B2" },
        live: "#F472B6",
        good: "#34D399",
        warn: "#FBBF24",
        bad: "#FB7185",
      },
      fontFamily: {
        display: ["Sora", "Inter", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(139,92,246,0.35), 0 12px 48px -12px rgba(139,92,246,0.55)",
        card: "0 1px 0 rgba(255,255,255,0.04) inset, 0 24px 60px -32px rgba(0,0,0,0.65)",
      },
      keyframes: {
        aurora: {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
          "33%": { transform: "translate3d(6%, -4%, 0) scale(1.08)" },
          "66%": { transform: "translate3d(-5%, 5%, 0) scale(0.96)" },
        },
        gradientShift: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        spinSlow: { to: { transform: "rotate(360deg)" } },
        pulseRing: {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "100%": { transform: "scale(1.6)", opacity: "0" },
        },
        blink: { "0%, 45%": { opacity: "1" }, "50%, 100%": { opacity: "0" } },
        dot: {
          "0%, 80%, 100%": { transform: "translateY(0)", opacity: "0.35" },
          "40%": { transform: "translateY(-4px)", opacity: "1" },
        },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        shimmer: { from: { backgroundPosition: "-200% 0" }, to: { backgroundPosition: "200% 0" } },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        wave: { "0%, 100%": { transform: "scaleY(0.35)" }, "50%": { transform: "scaleY(1)" } },
      },
      animation: {
        aurora: "aurora 22s ease-in-out infinite",
        gradientShift: "gradientShift 8s ease infinite",
        spinSlow: "spinSlow 14s linear infinite",
        pulseRing: "pulseRing 2s cubic-bezier(0.2, 0.6, 0.3, 1) infinite",
        blink: "blink 1s step-end infinite",
        dot: "dot 1.2s ease-in-out infinite",
        marquee: "marquee 40s linear infinite",
        shimmer: "shimmer 2.2s linear infinite",
        float: "float 6s ease-in-out infinite",
        wave: "wave 0.9s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
