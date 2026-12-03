import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        page: "var(--bg-page)",
        subtle: "var(--bg-subtle)",
        surface: "var(--bg-surface)",
        elevated: "var(--bg-elevated)",
        border: {
          subtle: "var(--border-subtle)",
          active: "var(--border-active)",
          strong: "var(--border-strong)",
          glass: "var(--glass-border)",
          "glass-bright": "var(--glass-border-bright)",
        },
        ink: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
          faint: "var(--text-faint)",
        },
        signal: {
          green: "var(--signal-green)",
          "green-dim": "var(--signal-green-glow)",
          amber: "var(--signal-amber)",
          "amber-dim": "rgba(245, 158, 11, 0.15)",
          cyan: "var(--signal-cyan)",
          "cyan-dim": "rgba(56, 189, 248, 0.15)",
          red: "var(--signal-red)",
          "red-dim": "rgba(239, 68, 68, 0.15)",
        },
        glass: {
          surface: "var(--glass-bg)",
          elevated: "var(--glass-bg-elevated)",
          card: "var(--glass-bg)",
          pill: "var(--glass-bg-pill)",
        }
      },
      borderRadius: {
        pill: "9999px",
        oval: "100px",
        container: "1.125rem",
        card: "0.875rem",
        "2xl": "0.875rem",
        "3xl": "1.125rem",
      },
      boxShadow: {
        "glass-sm": "var(--glass-specular-top), var(--glass-shadow-sm)",
        "glass-md": "var(--glass-specular-top), var(--glass-shadow)",
        "glass-lg": "var(--glass-specular-top), var(--glass-shadow-elevated)",
        "glass-glow-green": "inset 0 1px 1px 0 rgba(255, 255, 255, 0.15), 0 0 12px var(--signal-green-glow)",
        "glass-glow-cyan": "inset 0 1px 1px 0 rgba(255, 255, 255, 0.15), 0 0 12px rgba(56, 189, 248, 0.15)",
      },
      fontFamily: {
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      letterSpacing: {
        tighter: "-0.04em",
        tight: "-0.025em",
        mono: "0.06em",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "signal-flow": "signalFlow 8s linear infinite",
        "shimmer": "shimmer 2.5s ease-in-out infinite",
        "light-sweep": "lightSweep 3s ease-in-out infinite",
      },
      keyframes: {
        signalFlow: {
          "0%": { strokeDashoffset: "100" },
          "100%": { strokeDashoffset: "0" },
        },
        shimmer: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "0.9" },
        },
        lightSweep: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(200%)" },
        }
      },
    },
  },
  plugins: [],
} satisfies Config;
