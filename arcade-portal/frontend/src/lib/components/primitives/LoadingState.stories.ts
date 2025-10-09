import type { Meta, StoryObj } from '@storybook/svelte';
import LoadingState from './LoadingState.svelte';

const meta = {
  title: 'Primitives/LoadingState',
  component: LoadingState,
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: 'select',
      options: ['spinner', 'pulse', 'dots', 'skeleton'],
      description: 'Loading animation type'
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Size variant'
    },
    text: {
      control: 'text',
      description: 'Loading text to display'
    },
    fullScreen: {
      control: 'boolean',
      description: 'Display as full-screen overlay'
    }
  }
} satisfies Meta<LoadingState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Spinner: Story = {
  args: {
    type: 'spinner',
    size: 'md',
    text: '',
    fullScreen: false
  }
};

export const Pulse: Story = {
  args: {
    type: 'pulse',
    size: 'md',
    text: '',
    fullScreen: false
  }
};

export const Dots: Story = {
  args: {
    type: 'dots',
    size: 'md',
    text: '',
    fullScreen: false
  }
};

export const Skeleton: Story = {
  args: {
    type: 'skeleton',
    size: 'md',
    text: '',
    fullScreen: false
  }
};

export const WithText: Story = {
  args: {
    type: 'spinner',
    size: 'md',
    text: 'Loading game data...',
    fullScreen: false
  }
};

export const SmallSpinner: Story = {
  args: {
    type: 'spinner',
    size: 'sm',
    text: '',
    fullScreen: false
  }
};

export const LargeSpinner: Story = {
  args: {
    type: 'spinner',
    size: 'lg',
    text: 'Initializing arcade portal...',
    fullScreen: false
  }
};

export const FullScreenLoading: Story = {
  args: {
    type: 'pulse',
    size: 'lg',
    text: 'Launching game...',
    fullScreen: true
  }
};

export const AllTypes: Story = {
  render: () => ({
    Component: LoadingState,
    props: {}
  }),
  decorators: [
    () => ({
      template: `
        <div style="display: flex; flex-direction: column; gap: 2rem; padding: 2rem; background: #0a0a0a;">
          <div style="display: flex; gap: 2rem; align-items: center;">
            <div>
              <p style="color: #fff; margin-bottom: 1rem; font-size: 0.875rem;">Spinner</p>
              <LoadingState type="spinner" size="md" />
            </div>
            <div>
              <p style="color: #fff; margin-bottom: 1rem; font-size: 0.875rem;">Pulse</p>
              <LoadingState type="pulse" size="md" />
            </div>
            <div>
              <p style="color: #fff; margin-bottom: 1rem; font-size: 0.875rem;">Dots</p>
              <LoadingState type="dots" size="md" />
            </div>
          </div>
          <div>
            <p style="color: #fff; margin-bottom: 1rem; font-size: 0.875rem;">Skeleton</p>
            <LoadingState type="skeleton" size="md" />
          </div>
          <div>
            <p style="color: #fff; margin-bottom: 1rem; font-size: 0.875rem;">With Text</p>
            <LoadingState type="spinner" size="md" text="Loading arcade games..." />
          </div>
        </div>
      `
    })
  ]
};
