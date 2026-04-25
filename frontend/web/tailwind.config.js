/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'brutal-black': '#1a1a1a',
        'brutal-accent': '#ff3300',
        'brutal-warning': '#ffcc00',
        'brutal-blue': '#0066ff',
        'brutal-green': '#00cc66',
      },
      fontFamily: {
        mono: ['Courier New', 'Courier', 'monospace'],
      },
      boxShadow: {
        'brutal': '8px 8px 0 #1a1a1a',
        'brutal-sm': '4px 4px 0 #1a1a1a',
      },
    },
  },
  plugins: [],
}