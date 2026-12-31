/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './client/**/*.tsx'],
  theme: {
    extend: {
      colors: {
        ink: '#172033',
        muted: '#4f5b6b',
        page: '#f4f6f8',
        surface: '#ffffff',
        line: '#d5dce4',
        inset: '#eef2f6',
        // Environment colours carry meaning: they mark where work happens.
        development: '#3d348b',
        production: '#0f5c4c',
        confirmed: '#17663a',
        unresolved: '#8a4f00',
        conflict: '#a12626',
      },
    },
  },
  plugins: [],
}
