/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Muted, dusty blue — calmer than a saturated brand blue, meant to
        // read as soothing/non-clinical for a mental wellness app.
        brand: {
          50: '#f5f8fb',
          100: '#e8eef4',
          200: '#d1dfea',
          300: '#aec3d6',
          400: '#84a3bf',
          500: '#6b8cae',
          600: '#587599',
          700: '#4a6280',
          800: '#3d4f68',
          900: '#2f3d51',
        },
        // Dark mode palette — a deep blue-teal "night reading" tone instead
        // of generic dev-tool dark slate, meant to feel calm/therapeutic.
        night: {
          bg: '#0f1b2e', // page background
          surface: '#16283d', // card/surface background
          border: '#1e3a5f', // subtle blue-tinted border, low-contrast dividers
          text: '#e8eef5', // primary text — soft off-white, not pure white
          muted: '#9bb0c7', // secondary/muted text
        },
      },
    },
  },
  plugins: [],
}
