export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bistro: {
          50: '#f7f6f4',
          100: '#e8e6df',
          200: '#d0cbc0',
          300: '#b0a797',
          400: '#8e826b',
          500: '#756952',
          600: '#5e5340',
          700: '#4c4233',
          800: '#3f392e',
          900: '#363028',
          950: '#1d1915',
        },
        accent: {
          50: '#fff1f2',
          100: '#ffe1e3',
          200: '#ffc9cd',
          300: '#ff9ea6',
          400: '#ff6675',
          500: '#f43f5e',
          600: '#e11d48',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'pulse-subtle': 'pulseSubtle 2s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
        }
      }
    },
  },
  plugins: [],
}
