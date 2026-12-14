/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#09090d',
        obsidianLight: '#111118',
        crimson: {
          DEFAULT: '#e11d48',
          dark: '#9f1239',
          deep: '#4c0519',
          glow: 'rgba(225, 29, 72, 0.35)',
        },
        surface: '#0f0f16',
        background: '#09090d',
        textPrimary: '#f4f4f6',
        textSecondary: '#9ca3af',
      },
      fontFamily: {
        display: ['Syne', 'Inter', 'sans-serif'],
        serif: ['Instrument Serif', 'Georgia', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'crimson-glow': '0 0 60px rgba(225, 29, 72, 0.25)',
      },
    },
  },
  plugins: [],
};
