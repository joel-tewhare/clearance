/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './client/**/*.tsx'],
  theme: {
    extend: {
      colors: {
        ink: '#1b211c',
        muted: '#4a524c',
        page: '#e7e6df',
        surface: '#f3f2ec',
        index: '#deddd6',
        line: '#b7b8ae',
        inset: '#dddcd4',
        // Environment colours carry meaning: they mark where work happens.
        development: '#3a3278',
        production: '#0f4f40',
        confirmed: '#17663a',
        unresolved: '#8a4f00',
        conflict: '#a12626',
      },
      fontFamily: {
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      maxWidth: {
        register: '80rem',
      },
    },
  },
  plugins: [],
}
