/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: '#181A2A',
        brand: {
          50: '#f1efff', 100: '#e6e2ff', 200: '#cfc7ff', 300: '#b0a2ff',
          400: '#8d76ff', 500: '#6d5ef7', 600: '#5a45e0', 700: '#4a37b8',
          800: '#3c2f94', 900: '#332b75',
        },
        teal: { 400: '#2bd9cb', 500: '#12c2b6', 600: '#0a9d95' },
        sun: '#FFB020',
        danger: '#FF5470',
      },
      boxShadow: {
        soft: '0 4px 24px -8px rgba(24,26,42,0.18)',
        glow: '0 0 0 1px rgba(109,94,247,0.25), 0 18px 50px -18px rgba(109,94,247,0.55)',
      },
      keyframes: {
        'fade-up': { '0%': { opacity: 0, transform: 'translateY(14px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        'fade-in': { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        'pop': { '0%': { transform: 'scale(0.96)', opacity: 0 }, '100%': { transform: 'scale(1)', opacity: 1 } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        'spin-slow': { to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        'fade-up': 'fade-up .6s cubic-bezier(.2,.7,.2,1) both',
        'fade-in': 'fade-in .5s ease both',
        pop: 'pop .35s cubic-bezier(.2,.8,.2,1) both',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 2.5s linear infinite',
        'spin-slow': 'spin-slow 14s linear infinite',
      },
    },
  },
  plugins: [],
}
