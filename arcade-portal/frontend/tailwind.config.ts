import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{svelte,ts}', './src/**/*.md'],
  theme: {
    extend: {
      colors: {
        frontier: {
          DEFAULT: 'var(--color-frontier-600)'
        }
      }
    }
  },
  plugins: []
};

export default config;
