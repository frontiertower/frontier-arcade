import type { PageLoad } from './$types';
import type { ApiGame } from '$stores/games';

export const load: PageLoad = async ({ fetch, params }) => {
  const { id } = params;

  const response = await fetch(`/api/v1/games/${id}`);
  if (!response.ok) {
    throw new Error('Game not found');
  }

  const game = (await response.json()) as ApiGame;
  return { game };
};
