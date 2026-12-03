import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FFF8F1",
        sand: "#F6E7D6",
        bark: "#3B2416",
        soil: "#5C3A2A",
        clay: "#6E2C1B",
        clayink: "#5A2416",
        moss: "#1F4A3A",
        line: "#E4D3C1",
        danger: "#7F1D1D",
      },
      fontFamily: {
        sans: ['"Segoe UI"', "system-ui", "sans-serif"],
        serif: ["Georgia", '"Iowan Old Style"', "Palatino", "serif"],
      },
      maxWidth: {
        reading: "42rem",
      },
    },
  },
  plugins: [],
};

export default config;
