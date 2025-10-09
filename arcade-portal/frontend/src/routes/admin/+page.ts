import type { PageLoad } from './$types';
import type { ApiGame } from '$stores/games';

export const load: PageLoad = async ({ fetch }) => {
  const [gamesRes, healthRes] = await Promise.all([
    fetch('/api/v1/games?cached=true'),
    fetch('/api/v1/health')
  ]);

  const gamesPayload = gamesRes.ok ? await gamesRes.json() : { games: [] };
  const healthPayload = healthRes.ok ? await healthRes.json() : null;

  return {
    games: (gamesPayload.games ?? []) as ApiGame[],
    health: healthPayload
  };
};
