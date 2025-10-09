import type { Meta, StoryObj } from '@storybook/svelte';
import GameCard from './GameCard.svelte';
import type { GameCardData } from './GameCard.svelte';

const demoGame: GameCardData = {
  id: 'dino-blaster',
  title: 'Dino Blaster Runner',
  description: 'Sprint through neon jungles, dodge obstacles, and blast rogue drones.',
  media: {
    poster: 'https://placehold.co/600x400/1a1a1a/8b5cf6?text=Dino+Blaster'
  },
  meta: {
    players: '1-2',
    genre: 'Endless Runner',
    duration: '5-8 min'
  },
  tags: ['arcade', 'action', 'featured']
};

const meta: Meta<GameCard> = {
  title: 'Portal/GameCard',
  component: GameCard,
  args: {
    game: demoGame,
    focused: false,
    status: 'available'
  },
  argTypes: {
    status: {
      control: 'select',
      options: ['available', 'playing', 'unavailable', 'loading']
    }
  }
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Available: Story = {};

export const Focused: Story = {
  args: {
    focused: true
  }
};

export const Playing: Story = {
  args: {
    status: 'playing'
  }
};

export const Loading: Story = {
  args: {
    status: 'loading'
  }
};

export const Unavailable: Story = {
  args: {
    status: 'unavailable'
  }
};
