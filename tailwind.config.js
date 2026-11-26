/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        velvet: {
          DEFAULT: '#0B0C10',
          deep: '#16141A',
          panel: '#121217',
        },
        isil: {
          DEFAULT: '#E8B86D',
          glow: '#F5D69E',
          ink: '#9A6B26',
        },
        efe: {
          DEFAULT: '#89A8C2',
          glow: '#B8D0E3',
          ink: '#4A6B87',
        },
        paper: {
          DEFAULT: '#F4EFE6',
          warm: '#EDE5D7',
          edge: '#DFD5C3',
        },
        ink: {
          DEFAULT: '#231F20',
          muted: '#5C544E',
        },
        terracotta: {
          DEFAULT: '#B86B63',
          deep: '#944F48',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        hand: ['"Caveat"', '"Marck Script"', 'cursive'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
