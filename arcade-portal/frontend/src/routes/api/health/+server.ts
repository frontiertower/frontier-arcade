import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const API_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:8000';

export const GET: RequestHandler = async ({ fetch }) => {
	const frontendHealth = {
		status: 'ok',
		service: 'frontend',
		timestamp: new Date().toISOString()
	};

	try {
		const response = await fetch(`${API_URL}/api/v1/health`);
		const backendHealth = await response.json();

		return json({
			...frontendHealth,
			backend: backendHealth,
			overall: response.ok ? 'healthy' : 'degraded'
		});
	} catch (err) {
		console.error('Backend health check failed:', err);
		return json(
			{
				...frontendHealth,
				backend: { status: 'error', message: 'Backend unreachable' },
				overall: 'degraded'
			},
			{ status: 503 }
		);
	}
};
