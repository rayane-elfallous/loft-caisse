/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Custom color palette for Loft Work Lounge
        primary: {
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
        },
        background: {
          primary: '#0b3d2e',
          secondary: '#06291f',
          card: '#0f4a38',
        },
        text: {
          primary: '#ffffff',
          secondary: '#9ca3af',
          muted: '#a7f3d0',
        },
        border: {
          color: '#1f2937',
        },
        // Additional colors for UI elements
        green: {
          400: '#22c55e',
          500: '#16a34a',
        },
        blue: {
          400: '#60a5fa',
          500: '#3b82f6',
        },
        yellow: {
          400: '#f59e0b',
          500: '#d97706',
        },
        red: {
          400: '#ef4444',
          500: '#dc2626',
        },
        purple: {
          400: '#c084fc',
          500: '#a855f7',
        },
        orange: {
          400: '#f97316',
          500: '#ea580c',
        },
        cyan: {
          400: '#22d3ee',
          500: '#06b6d4',
        },
        pink: {
          400: '#f472b6',
          500: '#ec4899',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        loft: '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.2)',
        'loft-hover': '0 20px 25px -5px rgba(0, 0, 0, 0.4), 0 10px 10px -5px rgba(0, 0, 0, 0.3)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}