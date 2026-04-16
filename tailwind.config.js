/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        fadeIn: "fadeIn 0.5s ease-out forwards",
      },
      colors: {
        surface: "#0a0a0a",
        foreground: "#ffffff",
        muted: "#a3a3a3",
      },
      backgroundImage: {
        "gradient-tomato":
          "linear-gradient(135deg, rgb(239 68 68) 0%, rgb(249 115 22) 100%)",
      },
    },
  },
  plugins: [],
};
