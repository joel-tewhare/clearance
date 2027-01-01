/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './client/**/*.tsx'],
  theme: {
    extend: {
      colors: {
        ink: '#24180c',
        muted: '#5c4a36',
        page: '#f4efe3',
        surface: '#fbf7ee',
        selected: '#e7eefc',
        confirmedWash: '#e5f0e8',
        unresolvedWash: '#f6eadc',
        conflictWash: '#f6e4e4',
        index: '#1a4fd6',
        line: '#24180c',
        inset: '#ebe4d4',
        // Environment colours carry meaning: they mark where work happens.
        development: '#1a4fd6',
        production: '#0f4f40',
        confirmed: '#1b6b3a',
        unresolved: '#9a4a00',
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
