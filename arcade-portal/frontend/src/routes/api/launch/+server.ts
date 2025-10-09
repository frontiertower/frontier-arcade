import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const API_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:8000';

export const POST: RequestHandler = async ({ request, fetch }) => {
	try {
		const { gameId } = await request.json();

		if (!gameId) {
			throw error(400, 'Game ID is required');
		}

		const response = await fetch(`${API_URL}/api/v1/games/${gameId}/launch`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			}
		});

		if (!response.ok) {
			throw error(response.status, `Failed to launch game: ${response.statusText}`);
		}

		const data = await response.json();
		return json(data);
	} catch (err) {
		console.error('Failed to launch game:', err);
		if (err instanceof Error && 'status' in err) {
			throw err;
		}
		throw error(500, 'Failed to launch game');
	}
};
