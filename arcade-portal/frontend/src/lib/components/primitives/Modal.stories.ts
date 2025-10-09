import type { Meta, StoryObj } from '@storybook/svelte';
import Modal from './Modal.svelte';

const meta: Meta<Modal> = {
  title: 'Primitives/Modal',
  component: Modal,
  args: {
    open: true,
    title: 'Launch Game?',
    dismissible: true
  }
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  render: (args) => ({
    Component: Modal,
    props: {
      ...args
    },
    slots: {
      default: 'Launching a game will pause other sessions. Continue?',
      footer: '<button>Confirm</button>'
    }
  })
};

export const Undismissible: Story = {
  args: {
    dismissible: false,
    title: 'System Update'
  },
  render: (args) => ({
    Component: Modal,
    props: {
      ...args
    },
    slots: {
      default: 'The cabinet is applying updates. Please wait...',
      footer: '<button disabled>Processing</button>'
    }
  })
};
