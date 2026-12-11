import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: "#FFF8F0",
        editorial: "#173B5E",
        coral: "#F47C65",
        "soft-blue": "#E8F1F8",
        "light-coral": "#FCE3DC",
        muted: "#657487",
        success: "#4C9B79",
        border: "#E5DDD5",
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
