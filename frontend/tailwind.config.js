/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        control: {
          bg: '#090d16',
          panel: '#0f172a',
          card: '#131e36',
          cardHover: '#182644',
          border: '#1e293b',
          borderActive: '#334155',
          text: '#f8fafc',
          muted: '#94a3b8',
          dim: '#64748b'
        },
        solar: {
          light: '#fde047',
          DEFAULT: '#eab308',
          dark: '#ca8a04',
          glow: 'rgba(234, 179, 8, 0.15)'
        },
        wind: {
          light: '#38bdf8',
          DEFAULT: '#0284c7',
          dark: '#0369a1',
          glow: 'rgba(56, 189, 248, 0.15)'
        },
        battery: {
          light: '#4ade80',
          DEFAULT: '#22c55e',
          dark: '#16a34a',
          glow: 'rgba(34, 197, 94, 0.15)'
        },
        diesel: {
          light: '#fb923c',
          DEFAULT: '#ea580c',
          dark: '#c2410c',
          glow: 'rgba(234, 88, 12, 0.15)'
        },
        warning: '#f59e0b',
        critical: '#ef4444',
        success: '#10b981',
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'flow-right': 'flowRight 1.5s linear infinite',
      },
      keyframes: {
        flowRight: {
          '0%': { transform: 'translateX(-100%)', opacity: '0' },
          '50%': { opacity: '1' },
          '100%': { transform: 'translateX(100%)', opacity: '0' },
        }
      }
    },
  },
  plugins: [],
}
