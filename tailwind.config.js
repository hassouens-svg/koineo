/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    // Angles nets : rayons volontairement faibles (seuls les avatars restent ronds).
    borderRadius: { none: "0", sm: "2px", DEFAULT: "4px", md: "4px", lg: "6px", xl: "6px", "2xl": "8px", "3xl": "10px", full: "9999px" },
    extend: {
      colors: {
        nuit: { DEFAULT: "#182B45", 50: "#F2F5F9", 100: "#E1E7EF", 200: "#C3CEDC", 300: "#7F93B0", 400: "#56698A", 500: "#2A4468", 700: "#182B45", 800: "#132339", 900: "#0E1A2B", 950: "#08111D" },
        bordeaux: { DEFAULT: "#762F43", 50: "#F8EEF1", 100: "#EFD5DD", 300: "#C27D91", 500: "#933B54", 700: "#762F43", 900: "#4A1D2A" },
        or: { DEFAULT: "#C7A66A", 50: "#FAF5EB", 100: "#F1E5CC", 300: "#DCC394", 500: "#C7A66A", 700: "#9E7F45" },
        ivoire: { DEFAULT: "#F5F3EF", 50: "#FBFAF8", 200: "#ECE8E1", 300: "#DED8CE" },
        ciel: { DEFAULT: "#4E95CF", 50: "#EFF6FC", 100: "#DCEBF8", 200: "#B9D7F0", 300: "#8DBDE4", 500: "#4E95CF", 600: "#2F76B4", 700: "#245C8F" },
        ligne: "#E6E9EE",
      },
      fontFamily: { sans: ["Poppins", "system-ui", "sans-serif"], display: ["Poppins", "system-ui", "sans-serif"] },
      boxShadow: {
        soft: "0 1px 2px rgba(24,43,69,.04), 0 2px 8px -2px rgba(24,43,69,.06)",
        lift: "0 2px 4px rgba(24,43,69,.04), 0 18px 40px -16px rgba(24,43,69,.25)",
        bar: "0 12px 40px -12px rgba(24,43,69,.28)",
      },
      opacity: { 7: ".07", 12: ".12" },
      maxWidth: { site: "1600px" },
    },
  },
  plugins: [],
};
