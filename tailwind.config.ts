import type { Config } from "tailwindcss";

// Canopy design tokens (design/README.md). Hex values are authoritative.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F1EEE2",
        "paper-2": "#F7F4EC",
        ink: "#0C3A2A",
        surface: "#14503A",
        leaf: "#3C7D5E",
        sap: "#9ED658",
        berry: "#E6402E",
        "ink-on-dark": "#F1EEE2",
        muted: "#3a4a40",
        meta: "#5a6b60",
        faint: "#9ca99a",
      },
      borderColor: {
        hairline: "rgba(12,58,42,0.14)",
      },
      fontFamily: {
        display: ["var(--font-archivo)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        canopy: "6px",
        "canopy-lg": "8px",
        pill: "99px",
      },
      maxWidth: {
        content: "1040px",
      },
    },
  },
  plugins: [],
};

export default config;
