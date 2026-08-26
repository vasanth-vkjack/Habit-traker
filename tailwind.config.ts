import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#EAF1F8",
        surface: "#FBFDFF",
        charcoal: "#16263B",
        navy: "#2E5079",
        "navy-mid": "#5C82AC",
        "navy-light": "#C7DBEC",
        border: "#CFDDEA",
      },
    },
  },
  plugins: [],
};

export default config;
