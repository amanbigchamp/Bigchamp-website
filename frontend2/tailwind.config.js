/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
        display: ['Poppins', '"Instrument Sans"', 'sans-serif'],
      },
      colors: {
        quantum: {
          ink: '#1a1a21',
          muted: '#646473',
          surface: '#f5f5f7',
          dark: '#111116',
          accent: '#ef4444',
          emerald: '#16a34a',
        },
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
