/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          cream: '#F8F3ED',
          muted: '#F1EAE3',
        },
        primary: {
          coral: '#FF5757',
          terracotta: '#923122',
          soft: '#FFE5E3',
        },
        text: {
          charcoal: '#292321',
          secondary: '#786F6A',
        },
        surface: {
          white: '#FFFFFF',
        },
        border: {
          warm: '#EDE4DC',
        },
        status: {
          success: '#367A58',
          error: '#C43F3F',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', 'Playfair Display', 'serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
      borderRadius: {
        'sm': '10px',
        'md': '12px',
        'lg': '16px',
        'xl': '20px',
        'full': '9999px',
      },
      boxShadow: {
        'card': '0 2px 8px rgba(41, 35, 33, 0.04)',
        'modal': '0 10px 25px rgba(41, 35, 33, 0.15)',
        'pulse-coral': '0 0 0 12px rgba(255, 87, 87, 0.15), 0 0 0 24px rgba(255, 87, 87, 0.08)',
      },
    },
  },
  plugins: [],
};
