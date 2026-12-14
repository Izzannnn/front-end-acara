import type { Config } from "tailwindcss";
import { nextui } from "@nextui-org/react";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      // Bayangan keras bergeser khas TixLy; versi "calm" untuk panel admin.
      boxShadow: {
        hard: "4px 4px 0 0 #171310",
        "hard-sm": "2px 2px 0 0 #171310",
        "hard-lg": "6px 6px 0 0 #171310",
        calm: "0 1px 2px 0 rgb(23 19 16 / 0.06), 0 1px 3px 0 rgb(23 19 16 / 0.08)",
      },
      colors: {
        brand: {
          DEFAULT: "#FB7221",
          dark: "#E45F10",
          soft: "#FFF1E6",
        },
        ink: "#171310",
        cream: "#FFFBF6",
        sand: "#F7EFE5",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        marquee: "marquee 34s linear infinite",
        "fade-up": "fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  darkMode: "class",
  plugins: [
    nextui({
      themes: {
        light: {
          colors: {
            background: "#FFFBF6",
            foreground: "#171310",
            focus: "#FB7221",
            primary: { DEFAULT: "#FB7221", foreground: "#171310" },
            warning: { DEFAULT: "#FB7221", foreground: "#171310" },
          },
        },
      },
    }),
  ],
};
export default config;
