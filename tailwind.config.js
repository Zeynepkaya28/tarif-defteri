/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['Anton', 'Impact', 'sans-serif'],
        sans: ['Nunito', 'system-ui', 'sans-serif'],
      },
      colors: {
        cream: '#fbf6ee',
        ink: '#1d1712',
        tomato: { DEFAULT: '#e4572e', dark: '#c8431d' },
        saffron: '#f2a541',
        olive: '#6b8e4e',
        coal: '#14110f',
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(0,0,0,.25)',
      },
    },
  },
  plugins: [],
};
