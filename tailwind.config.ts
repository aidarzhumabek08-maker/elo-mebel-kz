import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        alabaster: '#F7F6F2',
        graphite: '#111111',
        ink: '#141414',
        muted: '#6E6D6A',
        hairline: '#E5E3DD',
        accent: '#FF5500',
        'stone-sage': '#E8EDE6',
        'stone-sand': '#F3ECE1',
        'stone-mist': '#E7EFF6',
      },
      fontFamily: {
        sans: ['var(--font-jakarta)', 'var(--font-manrope)', 'system-ui', 'sans-serif'],
        display: ['var(--font-space)', 'var(--font-manrope)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        bento: '24px',
      },
    },
  },
  plugins: [],
};

export default config;
