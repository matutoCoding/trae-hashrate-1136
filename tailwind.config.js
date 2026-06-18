/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        amber: {
          50: '#FBF8F1',
          100: '#F5F0E6',
          200: '#E6D5B8',
          300: '#D4B896',
          400: '#C9A227',
          500: '#B8860B',
          600: '#8B6914',
          700: '#6B4F0E',
          800: '#4A3509',
          900: '#2A1D05',
        },
        charcoal: {
          50: '#F5F5F5',
          100: '#E5E5E5',
          200: '#B8B8B8',
          300: '#8A8A8A',
          400: '#5C5C5C',
          500: '#3E3E3E',
          600: '#2A2A2A',
          700: '#1A1A1A',
          800: '#121212',
          900: '#0A0A0A',
        },
      },
      fontFamily: {
        display: ['Cinzel', 'serif'],
        sans: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px rgba(184, 134, 11, 0.08)',
        'amber': '0 8px 30px rgba(184, 134, 11, 0.15)',
      },
      backgroundImage: {
        'amber-gradient': 'linear-gradient(135deg, #C9A227 0%, #8B6914 100%)',
        'warm-gradient': 'linear-gradient(180deg, #FBF8F1 0%, #F5F0E6 100%)',
      },
    },
  },
  plugins: [],
};
