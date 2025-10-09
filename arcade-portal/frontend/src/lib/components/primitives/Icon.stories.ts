import type { Meta, StoryObj } from '@storybook/svelte';
import Icon from './Icon.svelte';

const meta: Meta<Icon> = {
  title: 'Primitives/Icon',
  component: Icon,
  args: {
    name: 'controller',
    size: 32
  },
  argTypes: {
    name: {
      control: 'select',
      options: ['controller', 'warning', 'info', 'close', 'check']
    },
    size: {
      control: { type: 'range', min: 12, max: 96, step: 4 }
    }
  }
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Warning: Story = {
  args: {
    name: 'warning',
    size: 40
  }
};
