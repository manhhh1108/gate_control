/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        shell: '#f7f8fe',
        sidebar: '#e4edff',
        topbar: '#cfdcf1',
        ink: '#071120',
        muted: '#4b5565',
        line: '#b9c4d8',
        primary: '#075dc5',
        success: '#0a8f3f',
        danger: '#c91313',
        warning: '#c46a00',
      },
      boxShadow: {
        panel: '0 1px 2px rgba(15, 23, 42, 0.08)',
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'Arial', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
