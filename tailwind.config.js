/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'cyber-green': '#00ff88',
        'cyber-cyan':  '#00d4ff',
        'cyber-dark':  '#070b15',
        'cyber-card':  '#0d1627',
        'cyber-border':'rgba(0,212,255,0.15)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      backgroundOpacity: {
        '4':  '0.04',
        '8':  '0.08',
        '12': '0.12',
      },
      boxShadow: {
        'glow-cyan':   '0 0 24px rgba(0,212,255,0.2)',
        'glow-green':  '0 0 24px rgba(0,255,136,0.2)',
        'glow-red':    '0 0 24px rgba(239,68,68,0.2)',
        'glow-purple': '0 0 24px rgba(168,85,247,0.2)',
        'inner-cyan':  'inset 0 1px 0 rgba(0,212,255,0.1)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
    },
  },
  plugins: [],
}
