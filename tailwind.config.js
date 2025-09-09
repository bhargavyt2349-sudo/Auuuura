/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        aura: {
          crimson: '#DC143C',
          azure: '#007FFF', 
          emerald: '#50C878',
          golden: '#FFD700',
          violet: '#8A2BE2',
          silver: '#C0C0C0',
          coral: '#FF7F50',
          indigo: '#4B0082',
          jade: '#00A86B',
          ruby: '#E0115F',
          sapphire: '#0F52BA',
          amber: '#FFBF00',
          rose: '#FF007F',
          teal: '#008080',
          bronze: '#CD7F32',
          pearl: '#F8F6F0'
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-gentle': 'bounce 2s infinite',
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        }
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}