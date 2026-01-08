/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'spirit-blue': '#1E3A8A',
        'spirit-gold': '#FFD700',
        'sanctuary-bg': '#f8fafc', /* subtle off-white background */
      },
      borderRadius: {
        'xl-2': '1rem',
      },
      spacing: {
        '18': '4.5rem',
      },
      boxShadow: {
        'sanctuary': '0 10px 30px rgba(17,24,39,0.08)',
      }
    },
  },
  plugins: [],
}
