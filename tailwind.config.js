/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/**/*.{js,ts,jsx,tsx,html}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        quadrant: {
          q1: '#EF4444',
          'q1-bg': '#FEE2E2',
          'q1-border': '#FCA5A5',
          'q1-text': '#991B1B',
          q2: '#10B981',
          'q2-bg': '#D1FAE5',
          'q2-border': '#6EE7B7',
          'q2-text': '#065F46',
          q3: '#F59E0B',
          'q3-bg': '#FEF3C7',
          'q3-border': '#FCD34D',
          'q3-text': '#92400E',
          q4: '#6B7280',
          'q4-bg': '#F3F4F6',
          'q4-border': '#D1D5DB',
          'q4-text': '#374151'
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite'
      }
    }
  },
  plugins: []
}
