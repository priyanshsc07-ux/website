import type { Config } from 'tailwindcss';

export default {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        surface: '#0a0a0a',
        ink: '#f4f4f4',
        accent: '#b8b8b8',
        panel: '#111111'
      },
      boxShadow: {
        glow: '0 20px 80px rgba(0, 0, 0, 0.45)'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
} satisfies Config;
