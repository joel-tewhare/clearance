/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './client/**/*.tsx'],
  theme: {
    extend: {
      colors: {
        ink: '#1b2230',
        muted: '#566072',
        page: '#eef1f4',
        line: '#cfd6de',
        // Environment colours carry meaning: they mark where work happens.
        development: '#4a3c9c',
        production: '#0b6350',
        confirmed: '#17663a',
        unresolved: '#8a4f00',
        conflict: '#a12626',
      },
    },
  },
  plugins: [],
}
