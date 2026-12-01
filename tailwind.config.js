/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter Variable', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      colors: {
        navy: { DEFAULT: '#0F2238', 700: '#16304D', 600: '#1E3D60', 500: '#2A4F78' },
        accent: { DEFAULT: '#1D4ED8', 50: '#EFF4FF', 100: '#DCE6FE', 600: '#1D4ED8', 700: '#1E40AF' },
        canvas: '#EEF2F6',
      },
      boxShadow: { card: '0 1px 2px rgba(15,34,56,.04), 0 1px 1px rgba(15,34,56,.03)', pop: '0 12px 32px -8px rgba(15,34,56,.25)' },
    },
  },
  plugins: [],
};
