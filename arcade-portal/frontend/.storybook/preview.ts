import type { Preview } from '@storybook/svelte';
import '../src/app.css';

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/
      }
    },
    backgrounds: {
      default: 'arcade',
      values: [
        { name: 'arcade', value: '#0a0a0a' },
        { name: 'surface', value: '#1a1a1a' }
      ]
    }
  }
};

export default preview;
