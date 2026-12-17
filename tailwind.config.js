/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        obsidian: '#070709',
        surface: '#0F0F14',
        neon: {
          purple: '#A855F7',
          light: '#C084FC',
          deep: '#7E22CE',
          glow: '#9333EA',
        },
      },
      boxShadow: {
        'neon-sm': '0 0 15px -3px rgba(168, 85, 247, 0.35)',
        'neon-md': '0 0 28px -4px rgba(168, 85, 247, 0.45)',
        'neon-lg': '0 0 50px -8px rgba(168, 85, 247, 0.5)',
      },
    },
  },
  plugins: [],
};
