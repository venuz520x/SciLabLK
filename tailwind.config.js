/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'Noto Sans Sinhala', 'system-ui', 'sans-serif'] },
      colors: {
        lab: {
          ink: '#0b2028',
          teal: '#37e0c1',
          cyan: '#50c9f5',
          night: '#071b22',
          panel: '#102a34',
        },
      },
      boxShadow: {
        glow: '0 0 70px rgba(55,224,193,.14)',
        card: '0 24px 80px rgba(4,22,28,.22)',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-14px)' } },
        orbit: { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
      },
      animation: { float: 'float 7s ease-in-out infinite', orbit: 'orbit 24s linear infinite' },
    },
  },
  plugins: [],
};
