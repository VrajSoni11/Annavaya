/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#E8F4F8',
          100: '#D1E9F1',
          200: '#A3D3E3',
          300: '#75BDD5',
          400: '#47A7C7',
          500: '#30A0E0',  // Main blue - 30A0E0
          600: '#006BBB',  // Darker blue - 006BBB
          700: '#005299',
          800: '#003A77',
          900: '#002255',
        },
        accent: {
          50: '#FFFBF5',
          100: '#8a967cff',
          200: '#648669ff',
          300: '#5c8164ff',
          400: '#4e8c64ff',
          500: '#4b9d4eff',  // Main beige/gold - FFC872
          600: '#91d461ff',  // Light beige - FFE3B3
          700: '#43de45ff',
          800: '#6ce01fff',
          900: '#51b34eff',
        }
      }
    },
  },
  plugins: [],
}