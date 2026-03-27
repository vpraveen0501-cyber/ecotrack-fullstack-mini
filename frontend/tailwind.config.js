/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        eco: {
          green: '#10b981',
          dark: '#064e3b',
          light: '#d1fae5'
        }
      }
    },
  },
  plugins: [],
}
