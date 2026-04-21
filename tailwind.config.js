/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        deepsea: {
          900: '#04111E', // Very dark blue, almost black
          800: '#0B1A2C', // Deep sea blue
          700: '#14273E', // Card background
          600: '#1D3654', // Hover states
          500: '#28466C', // Lighter accents
          400: '#3A5C87',
          300: '#5277A8',
        },
        accent: {
          blue: '#3b82f6', // Bright blue for active/focus
          cyan: '#06b6d4',
          teal: '#14b8a6',
        }
      },
      fontFamily: {
        sf: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
