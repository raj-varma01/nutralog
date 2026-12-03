import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ground: "#F3F5F7",
        surface: "#FFFFFF",
        ink: "#16213A",
        muted: "#5B6577",
        line: "#DDE2E9",
        leaf: { DEFAULT: "#1F6F5B", soft: "#E3F0EC" },
        chilli: "#C8402B",
        protein: "#3A5BD9",
        carbs: "#E0A021",
        fats: "#C45A8A",
      },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', "system-ui", "sans-serif"],
        sans: ['"Figtree Variable"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [animate],
};

export default config;
