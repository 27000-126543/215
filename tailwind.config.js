/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'space': {
          950: '#050A14',
          900: '#0A1628',
          800: '#0F1E3A',
          700: '#15274D',
          600: '#1E40AF',
          500: '#2563EB',
          400: '#3B82F6',
        },
        'tech': {
          cyan: '#06B6D4',
          blue: '#1E40AF',
          green: '#10B981',
          orange: '#F97316',
          red: '#EF4444',
          yellow: '#FBBF24',
        },
        'panel': {
          bg: '#0F172A',
          border: '#1E293B',
          hover: '#1E293B',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(6, 182, 212, 0.5)' },
          '100%': { boxShadow: '0 0 20px rgba(6, 182, 212, 0.8)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      },
      backgroundImage: {
        'grid-pattern': 'linear-gradient(rgba(30, 64, 175, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(30, 64, 175, 0.1) 1px, transparent 1px)',
      }
    },
  },
  plugins: [],
};
