/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",               // если есть
    "./src/**/*.{js,ts,jsx,tsx}", // твои компоненты
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
