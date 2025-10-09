import type { Meta, StoryObj } from '@storybook/svelte';
import NavigationGrid from './NavigationGrid.svelte';
import type { NavigationGame } from './NavigationGrid.svelte';

const demoGames: NavigationGame[] = [
  {
    id: 'pacman',
    title: 'Pac-Man Remix',
    description: 'Chomp through procedurally generated mazes with neon ghosts.',
    meta: {
      players: '1',
      genre: 'Maze',
      duration: '3-6 min'
    },
    status: 'available'
  },
  {
    id: 'dino-blaster',
    title: 'Dino Blaster Runner',
    description: 'Dodge obstacles and blast drones in an endless neon jungle.',
    meta: {
      players: '1-2',
      genre: 'Runner',
      duration: '5-8 min'
    },
    status: 'playing'
  },
  {
    id: 'tower-madness',
    title: 'Tower Madness',
    description: 'Defend the tower against waves of mischievous bots.',
    meta: {
      players: '1-2',
      genre: 'Defense',
      duration: '8-12 min'
    },
    status: 'available'
  },
  {
    id: 'sketch-battles',
    title: 'Sketch Battles',
    description: 'Draw, guess, and battle it out in a creative showdown.',
    meta: {
      players: '2-4',
      genre: 'Party',
      duration: '10-15 min'
    },
    status: 'unavailable'
  }
];

const meta: Meta<NavigationGrid> = {
  title: 'Portal/NavigationGrid',
  component: NavigationGrid,
  argTypes: {
    columns: {
      control: { type: 'range', min: 1, max: 6, step: 1 }
    }
  },
  args: {
    games: demoGames,
    columns: 4,
    wrapHorizontal: true
  }
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ThreeColumns: Story = {
  args: {
    columns: 3
  }
};

export const PointerFocusDisabled: Story = {
  args: {
    enablePointerFocus: false
  }
};
