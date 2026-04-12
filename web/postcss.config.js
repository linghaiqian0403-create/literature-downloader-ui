const path = require('node:path');
const autoprefixer = require('autoprefixer');
const tailwindcss = require('tailwindcss');

module.exports = {
  plugins: [tailwindcss({ config: path.join(__dirname, 'tailwind.config.js') }), autoprefixer()],
};
