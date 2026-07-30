export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#1a1a1a', accent: '#c9822d' },
      },
      fontFamily: { display: ['Fraunces', 'serif'], sans: ['Inter', 'sans-serif'] },
    },
  },
  plugins: [],
};
