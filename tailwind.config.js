/** @type {import('tailwindcss').Config} */

// Colours are defined as space-separated RGB channels in src/style.css so that
// every Tailwind utility (`bg-*`, `text-*`, `border-*`, `ring-*`, opacity
// modifiers, etc.) resolves through the same design tokens and automatically
// follows the active light/dark theme.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        reading: ['"Literata"', '"Playfair Display"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        // Brand accent — a warm antique gold. Shade 500/600 are the solid
        // accent used behind cream text; text-specific overrides live in CSS.
        brand: {
          50: token('brand-50'),
          100: token('brand-100'),
          200: token('brand-200'),
          300: token('brand-300'),
          400: token('brand-400'),
          500: token('brand-500'),
          600: token('brand-600'),
          700: token('brand-700'),
          800: token('brand-800'),
          900: token('brand-900'),
        },
        // Cinematic deep-navy scale, intentionally static in both themes so
        // hero / footer sections keep their brand identity.
        navy: {
          DEFAULT: token('bg-navy'),
          50: '#eaf1f8',
          100: '#dbe4f1',
          200: '#b7cbe0',
          300: '#8eaecf',
          400: '#6a8fbf',
          500: '#101d35',
          600: '#263a56',
          700: '#17243a',
          800: '#0d1422',
          900: '#050a14',
        },
        // Static gold ramp (used for fixed light chips such as the active nav pill).
        gold: {
          DEFAULT: '#c5a66a',
          50: '#fbf3e4',
          100: '#f6e8c7',
          200: '#f0d7a5',
          300: '#e7c27f',
          400: '#dfac57',
          500: '#c5a66a',
          600: '#ad905a',
          700: '#8f7749',
          800: '#705c3a',
          900: '#53442d',
        },
        blue: {
          DEFAULT: '#2563eb',
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#2563eb',
          600: '#1d4ed8',
          700: '#1e40af',
          800: '#1e3a8a',
          900: '#172554',
        },
        // Neutral ink scale — fully themed (surfaces, borders, body text).
        ink: {
          50: token('ink-50'),
          100: token('ink-100'),
          200: token('ink-200'),
          300: token('ink-300'),
          400: token('ink-400'),
          500: token('ink-500'),
          600: token('ink-600'),
          700: token('ink-700'),
          800: token('ink-800'),
          900: token('ink-900'),
          950: token('ink-950'),
        },
        ivory: token('bg-page'),
        cream: token('cream'),
        beige: token('bg-subtle'),
        charcoal: token('text-strong'),
        'warm-gray': token('text-muted'),
        paper: token('surface'),
        sepia: {
          bg: '#f4ede4',
          paper: '#fdf6e3',
          text: '#5c4033',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.6s ease-out forwards',
        'slide-down': 'slideDown 0.4s ease-out forwards',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
        'scale-in': 'scaleIn 0.3s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
        '3xl': '20px',
        '4xl': '24px',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
    },
  },
  plugins: [],
}
