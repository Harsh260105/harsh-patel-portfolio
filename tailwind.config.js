/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#EEEDE8",
        ink: "#121212",
        muted: "#4A4A48",
        faint: "#7A7A76",
        lime: "#C6F24E",
        cobalt: "#3654FF",
        tangerine: "#FF6B2C",
        cream: "#FFFDF6",
      },
      fontFamily: {
        display: ["Anton", "Impact", "Haettenschweiler", "sans-serif"],
        sans: ["Archivo", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      maxWidth: { site: "76rem" },
      boxShadow: {
        hard: "6px 6px 0 0 #121212",
        "hard-sm": "4px 4px 0 0 #121212",
        "hard-lg": "10px 10px 0 0 #121212",
      },
      keyframes: {
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        blink: { "0%,100%": { opacity: "1" }, "50%": { opacity: "0" } },
        bob: { "0%,100%": { transform: "translateY(0) rotate(var(--r,0deg))" }, "50%": { transform: "translateY(-8px) rotate(var(--r,0deg))" } },
      },
      animation: {
        marquee: "marquee 28s linear infinite",
        "marquee-slow": "marquee 60s linear infinite",
        blink: "blink 1.1s steps(1) infinite",
        bob: "bob 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
