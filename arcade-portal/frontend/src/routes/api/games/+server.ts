import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const API_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:8000';

export const GET: RequestHandler = async ({ fetch }) => {
	try {
		const response = await fetch(`${API_URL}/api/v1/games`);

		if (!response.ok) {
			throw error(response.status, `Backend API error: ${response.statusText}`);
		}

		const data = await response.json();
		return json(data);
	} catch (err) {
		console.error('Failed to fetch games:', err);
		throw error(500, 'Failed to fetch games from backend');
	}
};
