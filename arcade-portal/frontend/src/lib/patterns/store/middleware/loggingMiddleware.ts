/**
 * Logging Middleware
 *
 * Logs all actions and state changes for debugging.
 */

import type { Middleware, Action } from '../types';

export interface LoggingOptions {
	/**
	 * Enable/disable logging
	 */
	enabled?: boolean;

	/**
	 * Log level
	 */
	level?: 'log' | 'info' | 'debug';

	/**
	 * Collapse logs in console
	 */
	collapsed?: boolean;

	/**
	 * Filter function to determine which actions to log
	 */
	filter?: (action: Action) => boolean;
}

/**
 * Creates logging middleware
 */
export function createLoggingMiddleware<S>(options: LoggingOptions = {}): Middleware<S> {
	const {
		enabled = true,
		level = 'log',
		collapsed = false,
		filter = () => true,
	} = options;

	return (store) => (next) => (action) => {
		if (!enabled || !filter(action)) {
			return next(action);
		}

		const prevState = store.getState();
		const startTime = performance.now();

		// Log action
		const groupMethod = collapsed ? console.groupCollapsed : console.group;
		groupMethod(`Action: ${action.type}`);

		console[level]('Action:', action);
		console[level]('Previous State:', prevState);

		// Execute action
		next(action);

		// Log new state
		const nextState = store.getState();
		const duration = performance.now() - startTime;

		console[level]('Next State:', nextState);
		console[level](`Duration: ${duration.toFixed(2)}ms`);

		console.groupEnd();
	};
}
