/** @type {import('tailwindcss').Config} */
const neutral = {
  200: '#F0E8D6',
  300: '#DDD5C3',
  400: '#B7C2B3',
  500: '#6F8776',
  600: '#3F6350',
  700: '#2D503D',
  800: '#1F3D2B',
  900: '#0D1F16',
};
const sage = { 300: '#BCD8C8', 400: '#9CC4AE', 500: '#5E8D74', 600: '#47705B' };
const gold = { 400: '#D4B872', 500: '#C9A962', 600: '#B5954F' };

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Palette du site Loft Work Lounge : vert sapin, crème et doré
      colors: {
        white: '#FAF7F0',
        primary: {
          300: '#E3CF9B',
          400: '#D4B872',
          500: '#C9A962',
          600: '#B5954F',
          700: '#927639',
        },
        background: {
          primary: '#0D1F16',
          secondary: '#183020',
          card: '#1F3D2B',
        },
        card: '#1F3D2B',
        text: {
          primary: '#FAF7F0',
          secondary: '#DDD5C3',
          muted: '#B7C2B3',
          accent: '#D4B872',
        },
        'border-color': 'rgba(240, 232, 214, 0.15)',
        // Couleurs d'état, adoucies pour rester lisibles sur le vert
        success: { 500: '#7CC08D', 600: '#4F9463' },
        warning: { 500: '#E3B04B', 600: '#C08F2E' },
        error: { 500: '#EB8A7C', 600: '#C4513F' },
        info: { 500: '#9CC4AE', 600: '#5E8D74' },
        green: { 400: '#7CC08D', 500: '#4F9463', 600: '#3F7A50' },
        red: { 200: '#F6CFC8', 300: '#F1ADA2', 400: '#EB8A7C', 500: '#C4513F', 600: '#A54030', 900: '#5A2219' },
        yellow: { 200: '#F3DDA6', 400: '#E3B04B', 500: '#C08F2E' },
        // Teintes décoratives des pages, ramenées aux tons du site
        slate: neutral,
        gray: neutral,
        blue: sage,
        cyan: sage,
        teal: sage,
        emerald: sage,
        indigo: sage,
        purple: gold,
        pink: gold,
        orange: gold,
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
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