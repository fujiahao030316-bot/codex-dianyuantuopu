/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        space: {
          950: '#020617',
          925: '#06111f',
          900: '#08101d',
        },
      },
      boxShadow: {
        neon: '0 0 0 1px rgba(34, 211, 238, 0.22), 0 0 32px rgba(34, 211, 238, 0.18)',
        panel: '0 24px 60px rgba(2, 6, 23, 0.45)',
      },
      backgroundImage: {
        grid: 'linear-gradient(rgba(148, 163, 184, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.08) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
}
