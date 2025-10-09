import { describe, it, expect } from 'vitest';
import { gamesStore, setGameStatus, loadGames, resetGames } from './games';
import type { GameStatus } from '$components/portal/GameCard.svelte';
import type { NavigationGame } from '$components/portal/NavigationGrid.svelte';

function getStatus(id: string): GameStatus {
  let status: GameStatus = 'available';
  gamesStore.subscribe(($games) => {
    status = $games.find((game) => game.id === id)?.status ?? 'available';
  })();
  return status;
}

describe('games store', () => {
  it('updates game status and resets previous playing game', () => {
    const sampleGames: NavigationGame[] = [
      {
        id: 'pacman',
        title: 'Pac-Man Remix',
        description: 'Classic maze game',
        status: 'available',
        meta: {},
        tags: [],
        type: 'python'
      },
      {
        id: 'dino-blaster',
        title: 'Dino Blaster Runner',
        description: 'Run and blast',
        status: 'available',
        meta: {},
        tags: [],
        type: 'python'
      }
    ];
    resetGames();
    loadGames(sampleGames);
    setGameStatus('pacman', 'playing');
    expect(getStatus('pacman')).toBe('playing');

    setGameStatus('dino-blaster', 'playing');
    expect(getStatus('dino-blaster')).toBe('playing');
    expect(getStatus('pacman')).toBe('available');

    setGameStatus('pacman', 'available');
    setGameStatus('dino-blaster', 'available');
  });
});
