import type { Config } from "tailwindcss"

const config = {
  darkMode: "class",
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        glacier: {
          DEFAULT: "#8ECAE6",
          50: "#E8F5FA",
          100: "#D5ECF6",
          200: "#B0DAEE",
          300: "#8ECAE6", // Glacier Blue 
          400: "#5FB2DC",
          500: "#309AD2",
          600: "#2379A9",
          700: "#195978",
          800: "#0F3947",
          900: "#051A17",
        },
        nebula: {
          DEFAULT: "#9D4EDD",
          50: "#EFE1F9",
          100: "#E4CFF5",
          200: "#CEACED",
          300: "#B984E6",
          400: "#A366E0",
          500: "#9D4EDD", // Nebula Purple
          600: "#7A23C9",
          700: "#5C1B97",
          800: "#3F1266",
          900: "#210934",
        },
        neon: {
          DEFAULT: "#FFD700",
          50: "#FFFADB",
          100: "#FFF4B8",
          200: "#FFEA71",
          300: "#FFDF2A",
          400: "#FFD700", // Neon Yellow
          500: "#CCAC00",
          600: "#997F00",
          700: "#665500",
          800: "#332B00",
          900: "#1A1500",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "glow-pulse": {
          "0%, 100%": { boxShadow: "0 0 0.5px rgba(255, 215, 0, 0.5)" },
          "50%": { boxShadow: "0 0 10px rgba(255, 215, 0, 0.8)" }
        },
        "particle-flow": {
          "0%": { transform: "translateY(0) rotate(0deg)", opacity: "0" },
          "50%": { opacity: "1" },
          "100%": { transform: "translateY(-800px) rotate(360deg)", opacity: "0" }
        },
        "float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" }
        }
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "glow-pulse": "glow-pulse 3s infinite ease-in-out",
        "particle-flow": "particle-flow 25s linear infinite",
        "float": "float 6s ease-in-out infinite"
      },
      fontFamily: {
        inter: ["var(--font-inter)"],
        spaceGrotesk: ["var(--font-space-grotesk)"]
      },
      transitionDuration: {
        '300': '300ms',
      },
      transitionTimingFunction: {
        'ease-in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(140deg, #8ECAE6 0%, #9D4EDD 100%)',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config 