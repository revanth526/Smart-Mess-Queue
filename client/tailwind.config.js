/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        mess: {
          bg: '#F7F5EF',
          surface: '#FFFFFF',
          raised: '#EFECE4',
          ink: '#344054',
          inkSecondary: '#475467',
          inkMuted: '#667085',
          border: '#E7E3DA',
          accent: '#F28C28',
          accentHover: '#E07B1A',
          accentSoft: '#FFF6EC',
          accentText: '#B85D0B',
          accentInk: '#1D2939',
          positive: '#6B9B75',
          positiveText: '#2F5E3B',
          positiveSoft: '#EEF5F0',
          warning: '#B45309',
          negative: '#B91C1C',
        },
      },
      transitionTimingFunction: {
        unslop: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
