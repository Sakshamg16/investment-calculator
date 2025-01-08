/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      screens: {
        "c-mob": "480px",
        "c-xs": "600px",
        "c-sm": "768px",
        "c-md": "1024px",
        "c-lg": "1360px",
        "c-xl": "1425px",
      },
      fontFamily: {
        mono: ["Roboto Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
