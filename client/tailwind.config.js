/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0B1120',
        inkraised: '#131B2E',
        paper: '#F7F8FA',
        paperraised: '#FFFFFF',
        slate: {
          400: '#94A3B8',
          500: '#7C8CA6',
        },
        signal: {
          from: '#6366F1',
          to: '#22D3EE',
        },
        ember: '#F59E0B',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'signal-gradient': 'linear-gradient(135deg, #6366F1 0%, #22D3EE 100%)',
        'ember-gradient': 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)',
      },
    },
  },
  plugins: [],
};
