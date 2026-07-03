/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      fontFamily: {
        display: ["'Oswald'", "sans-serif"],
        body: ["'Outfit'", "sans-serif"],
      },
      colors: {
        court: {
          dark: "#0a0e17",
          mid: "#111827",
          light: "#1e293b",
        },
        basketball: {
          DEFAULT: "#f97316",
          light: "#fb923c",
          dark: "#ea580c",
        },
        gold: {
          DEFAULT: "#eab308",
          light: "#facc15",
          dark: "#ca8a04",
        },
      },
      animation: {
        "fade-in-up": "fadeInUp 0.5s ease-out both",
        bounce: "bounce 0.6s ease-out",
        glow: "glow 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
