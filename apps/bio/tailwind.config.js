import preset from '@letscareer/tailwind-config/preset';

/** @type {import('tailwindcss').Config} */
export default {
  presets: [preset],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#E8ECEF',
        accent: '#4880EE',
        danger: '#EF4B2F',
        on: '#46F046',
        line: '#D0D0DA',
        sub: '#8B8D9C',
      },
    },
  },
};
