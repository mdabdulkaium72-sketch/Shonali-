import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: "#F5B301",
          light: "#FFCE4D",
          dark: "#C78F00",
        },
        background: "#FFFDF7",
        foreground: "#1C1917",
        card: "#FFFFFF",
        "card-foreground": "#1C1917",
        primary: { DEFAULT: "#F5B301", foreground: "#1C1917" },
        secondary: { DEFAULT: "#FEF3C7", foreground: "#92400E" },
        muted: { DEFAULT: "#F5F5F4", foreground: "#78716C" },
        accent: { DEFAULT: "#FEF3C7", foreground: "#92400E" },
        border: "#E7E5E4",
        input: "#E7E5E4",
        ring: "#F5B301",
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.5rem",
        sm: "0.375rem",
      },
      fontFamily: {
        sans: ["ui-sans-system", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
