/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        nuit: { DEFAULT: "#182B45", 50: "#EEF2F7", 100: "#D6DEEA", 300: "#7F93B0", 500: "#2A4468", 700: "#182B45", 900: "#0E1A2B", 950: "#08111D" },
        bordeaux: { DEFAULT: "#762F43", 50: "#F8EEF1", 100: "#EFD5DD", 300: "#C27D91", 500: "#933B54", 700: "#762F43", 900: "#4A1D2A" },
        or: { DEFAULT: "#C7A66A", 50: "#FAF5EB", 100: "#F1E5CC", 300: "#DCC394", 500: "#C7A66A", 700: "#9E7F45" },
        ivoire: { DEFAULT: "#F5F3EF", 50: "#FBFAF8", 200: "#ECE8E1", 300: "#DED8CE" },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', "system-ui", "sans-serif"],
        display: ['"Plus Jakarta Sans Variable"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(24,43,69,.05), 0 4px 16px -6px rgba(24,43,69,.08)",
        lift: "0 2px 6px rgba(24,43,69,.06), 0 20px 40px -18px rgba(24,43,69,.28)",
        glow: "0 10px 30px -12px rgba(24,43,69,.45)",
      },
      borderRadius: { "4xl": "2rem" },
      opacity: { 7: ".07", 12: ".12" },
    },
  },
  plugins: [],
};
