import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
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
        // Institucional SGS
        sgs: {
          50: "#f0f7f4",
          100: "#dcefe6",
          200: "#bcdecd",
          300: "#8fc5ab",
          400: "#5aa682",
          500: "#3a8a68",
          600: "#2c6e53",
          700: "#255944",
          800: "#204738",
          900: "#1b3b2f",
          950: "#0d2119",
        },
        /**
         * Cores de segurança alinhadas à NR-26 (MTE)
         * Verde = segurança / liberado
         * Amarelo = atenção / cautela
         * Vermelho = perigo / proibição
         * Azul = obrigação / ação mandatória
         * Laranja = alerta de risco
         */
        safety: {
          green: {
            DEFAULT: "#2E7D32",
            foreground: "#ffffff",
            soft: "#E8F5E9",
            border: "#A5D6A7",
          },
          yellow: {
            DEFAULT: "#F9A825",
            foreground: "#1a1a1a",
            soft: "#FFF8E1",
            border: "#FFE082",
          },
          red: {
            DEFAULT: "#C62828",
            foreground: "#ffffff",
            soft: "#FFEBEE",
            border: "#EF9A9A",
          },
          blue: {
            DEFAULT: "#1565C0",
            foreground: "#ffffff",
            soft: "#E3F2FD",
            border: "#90CAF9",
          },
          orange: {
            DEFAULT: "#EF6C00",
            foreground: "#ffffff",
            soft: "#FFF3E0",
            border: "#FFCC80",
          },
          black: {
            DEFAULT: "#212121",
            foreground: "#ffffff",
          },
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        safety: "0 1px 2px rgba(13, 33, 25, 0.06), 0 4px 12px rgba(13, 33, 25, 0.06)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
