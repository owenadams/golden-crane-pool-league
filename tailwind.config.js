/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        pub: { 900: '#0f1317', 800: '#161c22', 700: '#1f2730', 600: '#2b3641' },
        baize: { 400: '#34d399', 500: '#10b981', 600: '#059669', 700: '#047857', 900: '#064e3b' },
        gold: { 400: '#facc15', 500: '#eab308' },
        silver: { 300: '#d1d5db', 400: '#b8bec8' },
      },
    },
  },
  plugins: [],
};
