/**
 * Persistence Middleware
 *
 * Automatically saves state to localStorage and loads on initialization.
 */

import type { Middleware, Action } from '../types';

export interface PersistenceOptions {
	/**
	 * Storage key
	 */
	key: string;

	/**
	 * Debounce delay in ms (to avoid excessive writes)
	 */
	debounce?: number;

	/**
	 * Filter function to determine which actions trigger save
	 */
	filter?: (action: Action) => boolean;

	/**
	 * Transform state before saving
	 */
	serialize?: (state: any) => any;

	/**
	 * Transform state after loading
	 */
	deserialize?: (state: any) => any;
}

/**
 * Creates persistence middleware
 */
export function createPersistenceMiddleware<S>(options: PersistenceOptions): Middleware<S> {
	const { key, debounce = 300, filter = () => true, serialize, deserialize } = options;

	let saveTimeout: ReturnType<typeof setTimeout> | null = null;

	const saveState = (state: S) => {
		try {
			const dataToSave = serialize ? serialize(state) : state;
			localStorage.setItem(key, JSON.stringify(dataToSave));
		} catch (error) {
			console.error('Failed to save state:', error);
		}
	};

	return (store) => (next) => (action) => {
		if (!filter(action)) {
			return next(action);
		}

		// Execute action
		next(action);

		// Debounced save
		if (saveTimeout) {
			clearTimeout(saveTimeout);
		}

		saveTimeout = setTimeout(() => {
			saveState(store.getState());
			saveTimeout = null;
		}, debounce);
	};
}

/**
 * Load persisted state from localStorage
 */
export function loadPersistedState<S>(
	key: string,
	deserialize?: (state: any) => any
): S | undefined {
	try {
		const saved = localStorage.getItem(key);
		if (!saved) return undefined;

		const parsed = JSON.parse(saved);
		return deserialize ? deserialize(parsed) : parsed;
	} catch (error) {
		console.error('Failed to load persisted state:', error);
		return undefined;
	}
}

/**
 * Clear persisted state
 */
export function clearPersistedState(key: string): void {
	try {
		localStorage.removeItem(key);
	} catch (error) {
		console.error('Failed to clear persisted state:', error);
	}
}
