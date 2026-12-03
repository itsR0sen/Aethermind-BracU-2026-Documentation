/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Instrument Sans"', '"Hind Siliguri"', 'system-ui', 'sans-serif'],
        bangla: ['"Hind Siliguri"', '"Instrument Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        paper: '#F6F7F4',
        inset: '#F1F3EF',
        hairline: '#DDE2DD',
        ink: '#121A17',
        muted: '#5A6661',
        taka: {
          DEFAULT: '#0E5A47',
          deep: '#0B3B32',
          hover: '#0A4637',
          tint: '#EAF3F0',
        },
        review: {
          DEFAULT: '#B45309',
          tint: '#FEF7E6',
          border: '#F2D49B',
        },
        risk: {
          DEFAULT: '#B91C1C',
          tint: '#FDF0F0',
          border: '#F3C2C2',
        },
      },
    },
  },
  plugins: [],
};
