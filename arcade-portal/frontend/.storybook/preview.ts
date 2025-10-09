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
        { name: 'surface', value: '#1a1a1a' },
        { name: 'elevated', value: '#2a2a2a' }
      ]
    },
    a11y: {
      config: {
        rules: [
          {
            id: 'color-contrast',
            enabled: true
          },
          {
            id: 'button-name',
            enabled: true
          },
          {
            id: 'aria-roles',
            enabled: true
          },
          {
            id: 'label',
            enabled: true
          }
        ]
      },
      options: {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice']
        }
      }
    },
    viewport: {
      viewports: {
        arcadeHD: {
          name: 'Arcade HD (1920x1080)',
          styles: {
            width: '1920px',
            height: '1080px'
          }
        },
        arcade4K: {
          name: 'Arcade 4K (3840x2160)',
          styles: {
            width: '3840px',
            height: '2160px'
          }
        },
        mobile: {
          name: 'Mobile',
          styles: {
            width: '375px',
            height: '667px'
          }
        },
        tablet: {
          name: 'Tablet',
          styles: {
            width: '768px',
            height: '1024px'
          }
        }
      },
      defaultViewport: 'arcadeHD'
    }
  }
};

export default preview;
