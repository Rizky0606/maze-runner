import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'hsl(142, 71%, 45%)',
          dark: 'hsl(142, 71%, 30%)',
          light: 'hsl(142, 71%, 60%)',
        },
        danger: {
          DEFAULT: 'hsl(0, 85%, 55%)',
          dark: 'hsl(0, 85%, 40%)',
        },
        warning: {
          DEFAULT: 'hsl(38, 92%, 55%)',
        },
        surface: {
          DEFAULT: 'hsl(220, 15%, 10%)',
          elevated: 'hsl(220, 15%, 15%)',
          border: 'hsl(220, 15%, 25%)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 3s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          from: { textShadow: '0 0 5px #22c55e, 0 0 10px #22c55e' },
          to: { textShadow: '0 0 20px #22c55e, 0 0 40px #22c55e' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}

export default config
