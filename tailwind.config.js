/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        carbon: {
          900: '#09090b',
          800: '#121216',
          700: '#18181b',
          600: '#27272a',
        },
        racing: {
          red: '#dc2626',
          darkRed: '#991b1b',
          glow: '#ef4444',
        },
        telemetry: {
          blue: '#0ea5e9',
          green: '#22c55e',
          amber: '#f59e0b',
        }
      },
      fontFamily: {
        sans: ['Rajdhani', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
