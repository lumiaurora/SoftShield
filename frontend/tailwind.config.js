/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cloud: {
          50: "#f8f4ff",
          100: "#f4ecff",
          200: "#ead8ff",
          300: "#d6befb",
          400: "#bca0f3",
          500: "#9c83df"
        },
        skyglass: {
          50: "#f5fbff",
          100: "#e9f7ff",
          200: "#d6efff",
          300: "#afdff5"
        },
        petal: {
          100: "#ffe9f4",
          200: "#ffd5e9",
          300: "#f9b8db"
        },
        shield: {
          700: "#23314d",
          800: "#162038",
          900: "#0f172b"
        }
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        sans: ["IBM Plex Sans", "sans-serif"]
      },
      boxShadow: {
        soft: "0 18px 50px rgba(70, 53, 130, 0.10)",
        glow: "0 0 0 1px rgba(255,255,255,0.35), 0 22px 60px rgba(102, 77, 166, 0.18)"
      },
      backgroundImage: {
        "dashboard-grid":
          "linear-gradient(rgba(125, 146, 198, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(125, 146, 198, 0.08) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
};
