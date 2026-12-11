import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.tsx", "./components/**/*.tsx"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#f0eee6",
          alt: "#e8e5dc",
          card: "#ffffff",
        },
        ink: {
          DEFAULT: "#182e30",
          muted: "#5a7072",
          light: "#8a9e9f",
        },
        teal: {
          DEFAULT: "#335c5d",
          hover: "#264849",
          soft: "#d8e7e5",
          accent: "#438284",
          light: "#edf5f4",
        },
        sage: "#8ba7a5",
        sand: "#ece9df",
      },
      fontFamily: {
        serif: ["Playfair Display", "Georgia", "serif"],
        sans: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
      },
      animation: {
        "float": "float 6s ease-in-out infinite",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "wave": "wave 1.5s ease-in-out infinite alternate",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        wave: {
          "0%": { height: "20%" },
          "100%": { height: "100%" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

