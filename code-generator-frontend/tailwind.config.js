/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      animation: {
        'gradient': 'gradient 6s ease infinite',
        'float': 'float 3s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        gradient: {
          '0%, 100%': {
            'background-size': '200% 200%',
            'background-position': 'left center'
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'right center'
          },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgb(16 185 129), 0 0 10px rgb(16 185 129), 0 0 15px rgb(16 185 129)' },
          '100%': { boxShadow: '0 0 10px rgb(16 185 129), 0 0 20px rgb(16 185 129), 0 0 30px rgb(16 185 129)' },
        }
      },
      backdropBlur: {
        xs: '2px',
      },
      colors: {
        'code-bg': '#0f172a',
        'code-text': '#10b981',
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}