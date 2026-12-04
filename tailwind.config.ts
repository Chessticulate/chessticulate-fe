import type { Config } from "tailwindcss";

// All colors are defined as RGB channel triplets in src/app/globals.css so they can
// be themed in one place and still support Tailwind's `/opacity` modifier.
const token = (name: string) => `rgb(var(--c-${name}) / <alpha-value>)`;

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: token("bg"),
        surface: token("surface"),
        "surface-2": token("surface-2"),
        line: token("line"),
        ink: token("ink"),
        muted: token("muted"),
        pink: token("pink"),
        cyan: token("cyan"),
        yellow: token("yellow"),
        danger: token("danger"),
        success: token("success"),
        "sq-light": token("sq-light"),
        "sq-dark": token("sq-dark"),
      },
      fontFamily: {
        pixel: ["var(--font-pixel)", "monospace"],
        body: ["var(--font-body)", "monospace"],
      },
      fontSize: {
        // Press Start 2P is very wide; these are tuned for it
        "px-xs": ["0.5rem", { lineHeight: "1.4" }],
        "px-sm": ["0.625rem", { lineHeight: "1.5" }],
        "px-base": ["0.75rem", { lineHeight: "1.5" }],
        "px-lg": ["1rem", { lineHeight: "1.4" }],
        "px-xl": ["1.5rem", { lineHeight: "1.3" }],
        "px-2xl": ["2rem", { lineHeight: "1.25" }],
      },
      boxShadow: {
        "glow-pink":
          "0 0 0 1px rgb(var(--c-pink) / 0.6), 0 0 12px rgb(var(--c-pink) / 0.45)",
        "glow-cyan":
          "0 0 0 1px rgb(var(--c-cyan) / 0.6), 0 0 12px rgb(var(--c-cyan) / 0.45)",
        "glow-yellow":
          "0 0 0 1px rgb(var(--c-yellow) / 0.6), 0 0 12px rgb(var(--c-yellow) / 0.4)",
        // chunky offset "pressed key" shadow
        pixel: "4px 4px 0 0 rgb(0 0 0 / 0.6)",
        "pixel-sm": "2px 2px 0 0 rgb(0 0 0 / 0.6)",
      },
      keyframes: {
        blink: {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" },
        },
        "pop-in": {
          "0%": { transform: "scale(0.85)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        blink: "blink 1s steps(1, end) infinite",
        "pop-in": "pop-in 160ms steps(4, end) both",
      },
    },
  },
  plugins: [],
};
export default config;
