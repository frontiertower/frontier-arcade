import type { PageLoad } from './$types';
import type { ApiGame } from '$stores/games';

export const load: PageLoad = async ({ fetch, depends }) => {
  depends('api:games');

  try {
    const response = await fetch('/api/v1/games');
    if (!response.ok) {
      throw new Error(`Failed to load games: ${response.status}`);
    }
    const payload = await response.json();
    const games = (payload.games ?? []) as ApiGame[];
    return {
      games,
      error: null,
      cached: Boolean(payload.cached),
      cachedAt: payload.cached_at ?? null
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.warn('[portal] unable to fetch games, rendering empty state:', message);
    return { games: null, error: message, cached: true, cachedAt: null };
  }
};
