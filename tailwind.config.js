/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/**/*.{html,ts}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
            },
            colors: {
                apple: {
                    blue: '#007AFF',
                    gray: '#F5F5F7',
                    text: '#1D1D1F',
                }
            }
        },
    },
    plugins: [],
}
