import type { Meta, StoryObj } from '@storybook/svelte';
import StatusIndicator from './StatusIndicator.svelte';

const meta = {
  title: 'Primitives/StatusIndicator',
  component: StatusIndicator,
  tags: ['autodocs'],
  argTypes: {
    status: {
      control: 'select',
      options: ['online', 'playing', 'error', 'loading', 'offline'],
      description: 'Status type to display'
    },
    label: {
      control: 'text',
      description: 'Custom label text (optional)'
    },
    showIcon: {
      control: 'boolean',
      description: 'Show status icon'
    },
    showLabel: {
      control: 'boolean',
      description: 'Show status label'
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Size variant'
    },
    pulse: {
      control: 'boolean',
      description: 'Enable pulse animation'
    }
  }
} satisfies Meta<StatusIndicator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Online: Story = {
  args: {
    status: 'online',
    showIcon: true,
    showLabel: true,
    size: 'md',
    pulse: true
  }
};

export const Playing: Story = {
  args: {
    status: 'playing',
    showIcon: true,
    showLabel: true,
    size: 'md',
    pulse: true
  }
};

export const Error: Story = {
  args: {
    status: 'error',
    showIcon: true,
    showLabel: true,
    size: 'md',
    pulse: false
  }
};

export const Loading: Story = {
  args: {
    status: 'loading',
    showIcon: true,
    showLabel: true,
    size: 'md',
    pulse: false
  }
};

export const Offline: Story = {
  args: {
    status: 'offline',
    showIcon: true,
    showLabel: true,
    size: 'md',
    pulse: false
  }
};

export const CustomLabel: Story = {
  args: {
    status: 'online',
    label: 'System Operational',
    showIcon: true,
    showLabel: true,
    size: 'md',
    pulse: true
  }
};

export const IconOnly: Story = {
  args: {
    status: 'online',
    showIcon: true,
    showLabel: false,
    size: 'md',
    pulse: true
  }
};

export const LabelOnly: Story = {
  args: {
    status: 'playing',
    showIcon: false,
    showLabel: true,
    size: 'md',
    pulse: true
  }
};

export const Small: Story = {
  args: {
    status: 'online',
    showIcon: true,
    showLabel: true,
    size: 'sm',
    pulse: true
  }
};

export const Large: Story = {
  args: {
    status: 'playing',
    showIcon: true,
    showLabel: true,
    size: 'lg',
    pulse: true
  }
};

export const AllStates: Story = {
  render: () => ({
    Component: StatusIndicator,
    props: {}
  }),
  decorators: [
    () => ({
      template: `
        <div style="display: flex; flex-direction: column; gap: 1rem; padding: 1rem; background: #0a0a0a;">
          <StatusIndicator status="online" />
          <StatusIndicator status="playing" />
          <StatusIndicator status="error" />
          <StatusIndicator status="loading" />
          <StatusIndicator status="offline" />
        </div>
      `
    })
  ]
};
