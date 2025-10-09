import { derived, get, writable } from 'svelte/store';
import type { GameStatus } from '$components/portal/GameCard.svelte';
import type { NavigationGame } from '$components/portal/NavigationGrid.svelte';

interface GameCategory {
  id: string;
  label: string;
}

export interface ApiGame {
  id: string;
  title: string;
  description: string;
  type: 'python' | 'web';
  path: string;
  status?: GameStatus;
  metadata: {
    players?: string | null;
    controls?: string[] | null;
    genre?: string | null;
    difficulty?: string | null;
    port?: number | null;
    icon?: string | null;
    screenshot?: string | null;
    extra?: Record<string, unknown>;
  };
}

const categories: GameCategory[] = [
  { id: 'all', label: 'All Games' },
  { id: 'featured', label: 'Featured' },
  { id: 'action', label: 'Action' },
  { id: 'party', label: 'Party' },
  { id: 'retro', label: 'Retro' }
];

const store = writable<NavigationGame[]>([]);

export const gamesStore = {
  subscribe: store.subscribe,
  set: store.set,
  update: store.update
};

export function loadGames(games: NavigationGame[]): void {
  store.set(games);
}

export function resetGames(): void {
  store.set([]);
}

export function mapApiGame(api: ApiGame): NavigationGame {
  const extra = (api.metadata.extra ?? {}) as Record<string, unknown>;
  const duration =
    typeof extra.session === 'string'
      ? (extra.session as string)
      : typeof extra.duration === 'string'
        ? (extra.duration as string)
        : undefined;

  return {
    id: api.id,
    title: api.title,
    description: api.description,
    status: api.status ?? 'available',
    meta: {
      players: api.metadata.players ?? undefined,
      genre: api.metadata.genre ?? undefined,
      duration
    },
    tags: deriveTags(api),
    type: api.type
  };
}

function deriveTags(game: ApiGame): string[] {
  const tags = new Set<string>();
  if (game.metadata.genre) {
    tags.add(game.metadata.genre.toLowerCase());
  }
  if (game.metadata.players) {
    const numeric = parseInt(game.metadata.players, 10);
    if (!Number.isNaN(numeric) && numeric > 1) {
      tags.add('party');
    }
  }
  return Array.from(tags);
}

export function setGameStatus(gameId: string, status: GameStatus): void {
  store.update((games) =>
    games.map((game) => {
      if (game.id === gameId) {
        return { ...game, status };
      }
      if (status === 'playing' && game.status === 'playing' && game.id !== gameId) {
        return { ...game, status: 'available' };
      }
      return game;
    })
  );
}

export function setGameLoading(gameId: string): void {
  setGameStatus(gameId, 'loading');
}

export function setGameAvailable(gameId: string): void {
  setGameStatus(gameId, 'available');
}

export const featuredGamesStore = derived(gamesStore, ($games) =>
  $games.filter((game) => game.tags?.includes('featured'))
);

export const gameCountStore = derived(gamesStore, ($games) => $games.length);

export function getFocusedGame(initialId?: string | null): NavigationGame | null {
  const games = get(gamesStore);
  if (!games.length) return null;
  return (
    games.find((game) => game.id === initialId) ??
    games.find((game) => game.status !== 'unavailable') ??
    games[0]
  );
}

export { categories as gameCategories };
