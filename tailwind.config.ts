import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // 🌺 Envana-ish palette
        "envana-accent": "#FF5B61",        // coral for buttons, active states
        "envana-accent-soft": "#FFECEE",   // soft coral chip background

        "envana-ink": "#26252A",           // main text
        "envana-muted": "#6B6A72",         // secondary text

        "envana-line": "#E4E0E8",          // borders
        "envana-bg": "#F8F5FA",            // page background
        "envana-card": "#FFFFFF",          // card background
      },
    },
  },
  plugins: [],
};

export default config;
