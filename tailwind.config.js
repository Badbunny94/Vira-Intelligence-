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
        // Canvas background
        canvas: {
          DEFAULT: '#09090b',
          900: '#09090b',
          800: '#121216',
          700: '#18181b',
          600: '#27272a',
        },
        // Sunset orange primary accent
        sunset: {
          500: '#fb923c',
          600: '#f97316',
          400: '#fc8169',
          300: '#fda86a',
        },
        // Crimson accent for alerts/errors
        crimson: {
          500: '#f43f5e',
          600: '#dc2626',
          700: '#b91c1c',
        },
        // Telemetry blue/green for engine data
        telemetry: {
          blue: '#0ea5e9',
          green: '#22c55e',
          amber: '#f59e0b',
        },
        // Glass effect borders
        glass: {
          DEFAULT: 'rgba(255, 255, 255, 0.08)',
          sunset: 'rgba(251, 146, 60, 0.15)',
          crimson: 'rgba(244, 63, 94, 0.15)',
        },
      },
      fontFamily: {
        sans: ['Rajdhani', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backdropBlur: {
        xs: '2px',
        sm: '12px',
        md: '20px',
        lg: '28px',
      },
      boxShadow: {
        'glass': '0 8px 32px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
        'glass-deep': '0 8px 32px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
        'glass-lg': '0 12px 48px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
      },
    },
  },
  plugins: [],
};
