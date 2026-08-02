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
          DEFAULT: '#1e3e2f', // Soft Forest Green
          light: '#2c4f3e',
          dark: '#12251c',
        },
        secondary: {
          DEFAULT: '#fdfbf7', // Cream
          dark: '#f4efe6',
        },
        accent: {
          DEFAULT: '#8fa89b', // Muted Sage
          light: '#aec2b6',
          dark: '#738d80',
        },
        warmWhite: '#faf9f6', // Warm White Background
        darkGray: '#2d312e', // Text Color
        text: {
          DEFAULT: '#2d312e',
          light: '#5b6862',
        },
        mutedRed: '#c86b6b', // Danger
        naturalGreen: '#4a7a56', // Success
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        premium: '0 10px 30px -10px rgba(30, 62, 47, 0.08)',
      }
    },
  },
  plugins: [],
}
