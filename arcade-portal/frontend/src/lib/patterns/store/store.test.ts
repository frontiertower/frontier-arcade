/**
 * State Management Store Tests
 *
 * Comprehensive tests for Store, middleware, and game slice.
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { createStore, combineReducers } from './Store';
import { createLoggingMiddleware } from './middleware/loggingMiddleware';
import {
	createPersistenceMiddleware,
	loadPersistedState,
	clearPersistedState,
} from './middleware/persistenceMiddleware';
import {
	gameReducer,
	initialGameState,
	gameActions,
	GameActionTypes,
	type GameState,
} from './slices/gameSlice';
import type { Action, Reducer } from './types';
import type { Game } from '$lib/stores/games.svelte';

// Mock localStorage
const localStorageMock = (() => {
	let store: Record<string, string> = {};

	return {
		getItem: (key: string) => store[key] || null,
		setItem: (key: string, value: string) => {
			store[key] = value.toString();
		},
		removeItem: (key: string) => {
			delete store[key];
		},
		clear: () => {
			store = {};
		},
	};
})();

Object.defineProperty(global, 'localStorage', {
	value: localStorageMock,
	writable: true,
});

describe('Store', () => {
	// Simple counter for testing
	type CounterState = { count: number };
	const counterReducer: Reducer<CounterState> = (state = { count: 0 }, action: Action) => {
		switch (action.type) {
			case 'INCREMENT':
				return { count: state.count + 1 };
			case 'DECREMENT':
				return { count: state.count - 1 };
			case 'SET':
				return { count: action.payload };
			default:
				return state;
		}
	};

	beforeEach(() => {
		localStorageMock.clear();
	});

	it('should create store with initial state', () => {
		const store = createStore({
			reducer: counterReducer,
			initialState: { count: 0 },
		});

		expect(store.getState()).toEqual({ count: 0 });
	});

	it('should dispatch actions and update state', () => {
		const store = createStore({
			reducer: counterReducer,
			initialState: { count: 0 },
		});

		store.dispatch({ type: 'INCREMENT' });
		expect(store.getState().count).toBe(1);

		store.dispatch({ type: 'INCREMENT' });
		expect(store.getState().count).toBe(2);

		store.dispatch({ type: 'DECREMENT' });
		expect(store.getState().count).toBe(1);
	});

	it('should handle actions with payload', () => {
		const store = createStore({
			reducer: counterReducer,
			initialState: { count: 0 },
		});

		store.dispatch({ type: 'SET', payload: 42 });
		expect(store.getState().count).toBe(42);
	});

	it('should notify listeners on state change', () => {
		const store = createStore({
			reducer: counterReducer,
			initialState: { count: 0 },
		});

		const listener = vi.fn();
		store.subscribe(listener);

		store.dispatch({ type: 'INCREMENT' });
		expect(listener).toHaveBeenCalledWith({ count: 1 });

		store.dispatch({ type: 'INCREMENT' });
		expect(listener).toHaveBeenCalledWith({ count: 2 });
	});

	it('should not notify listeners if state does not change', () => {
		const store = createStore({
			reducer: counterReducer,
			initialState: { count: 0 },
		});

		const listener = vi.fn();
		store.subscribe(listener);

		store.dispatch({ type: 'UNKNOWN_ACTION' });
		expect(listener).not.toHaveBeenCalled();
	});

	it('should allow multiple listeners', () => {
		const store = createStore({
			reducer: counterReducer,
			initialState: { count: 0 },
		});

		const listener1 = vi.fn();
		const listener2 = vi.fn();

		store.subscribe(listener1);
		store.subscribe(listener2);

		store.dispatch({ type: 'INCREMENT' });

		expect(listener1).toHaveBeenCalled();
		expect(listener2).toHaveBeenCalled();
	});

	it('should allow unsubscribing', () => {
		const store = createStore({
			reducer: counterReducer,
			initialState: { count: 0 },
		});

		const listener = vi.fn();
		const unsubscribe = store.subscribe(listener);

		store.dispatch({ type: 'INCREMENT' });
		expect(listener).toHaveBeenCalledTimes(1);

		unsubscribe();

		store.dispatch({ type: 'INCREMENT' });
		expect(listener).toHaveBeenCalledTimes(1); // Should not be called again
	});

	it('should replace reducer', () => {
		const store = createStore({
			reducer: counterReducer,
			initialState: { count: 0 },
		});

		store.dispatch({ type: 'INCREMENT' });
		expect(store.getState().count).toBe(1);

		// Replace with new reducer that doubles
		const doublingReducer: Reducer<CounterState> = (state = { count: 0 }, action: Action) => {
			if (action.type === 'DOUBLE') {
				return { count: state.count * 2 };
			}
			return state;
		};

		store.replaceReducer(doublingReducer);
		store.dispatch({ type: 'DOUBLE' });
		expect(store.getState().count).toBe(2);
	});
});

describe('Middleware', () => {
	type CounterState = { count: number };
	const counterReducer: Reducer<CounterState> = (state = { count: 0 }, action: Action) => {
		switch (action.type) {
			case 'INCREMENT':
				return { count: state.count + 1 };
			default:
				return state;
		}
	};

	beforeEach(() => {
		localStorageMock.clear();
		vi.clearAllMocks();
	});

	it('should apply logging middleware', () => {
		const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

		const loggingMiddleware = createLoggingMiddleware({ level: 'log', collapsed: false });

		const store = createStore({
			reducer: counterReducer,
			initialState: { count: 0 },
			middleware: [loggingMiddleware],
		});

		store.dispatch({ type: 'INCREMENT' });

		expect(consoleSpy).toHaveBeenCalled();
		consoleSpy.mockRestore();
	});

	it('should apply persistence middleware', async () => {
		const persistenceMiddleware = createPersistenceMiddleware({
			key: 'test-store',
			debounce: 0, // No debounce for testing
		});

		const store = createStore({
			reducer: counterReducer,
			initialState: { count: 0 },
			middleware: [persistenceMiddleware],
		});

		store.dispatch({ type: 'INCREMENT' });

		// Wait for debounce
		await new Promise((resolve) => setTimeout(resolve, 10));

		const saved = localStorageMock.getItem('test-store');
		expect(saved).toBeTruthy();
		expect(JSON.parse(saved!)).toEqual({ count: 1 });
	});

	it('should load persisted state', () => {
		localStorageMock.setItem('test-store', JSON.stringify({ count: 42 }));

		const loaded = loadPersistedState<CounterState>('test-store');
		expect(loaded).toEqual({ count: 42 });
	});

	it('should clear persisted state', () => {
		localStorageMock.setItem('test-store', JSON.stringify({ count: 42 }));
		clearPersistedState('test-store');

		const loaded = loadPersistedState('test-store');
		expect(loaded).toBeUndefined();
	});

	it('should apply multiple middleware in order', () => {
		const order: string[] = [];

		const middleware1 = () => (next: (action: Action) => void) => (action: Action) => {
			order.push('middleware1-before');
			next(action);
			order.push('middleware1-after');
		};

		const middleware2 = () => (next: (action: Action) => void) => (action: Action) => {
			order.push('middleware2-before');
			next(action);
			order.push('middleware2-after');
		};

		const store = createStore({
			reducer: counterReducer,
			initialState: { count: 0 },
			middleware: [middleware1, middleware2],
		});

		store.dispatch({ type: 'INCREMENT' });

		expect(order).toEqual([
			'middleware1-before',
			'middleware2-before',
			'middleware2-after',
			'middleware1-after',
		]);
	});

	it('should allow adding middleware after creation', () => {
		const store = createStore({
			reducer: counterReducer,
			initialState: { count: 0 },
		});

		const listener = vi.fn();
		const testMiddleware =
			() => (next: (action: Action) => void) => (action: Action) => {
				listener(action);
				next(action);
			};

		store.use(testMiddleware);
		store.dispatch({ type: 'INCREMENT' });

		expect(listener).toHaveBeenCalledWith({ type: 'INCREMENT' });
	});
});

describe('combineReducers', () => {
	type AppState = {
		counter: { count: number };
		user: { name: string };
	};

	const counterReducer: Reducer<AppState['counter']> = (
		state = { count: 0 },
		action: Action
	) => {
		if (action.type === 'INCREMENT') {
			return { count: state.count + 1 };
		}
		return state;
	};

	const userReducer: Reducer<AppState['user']> = (state = { name: '' }, action: Action) => {
		if (action.type === 'SET_NAME') {
			return { name: action.payload };
		}
		return state;
	};

	it('should combine multiple reducers', () => {
		const rootReducer = combineReducers<AppState>({
			counter: counterReducer,
			user: userReducer,
		});

		const store = createStore({
			reducer: rootReducer,
			initialState: {
				counter: { count: 0 },
				user: { name: '' },
			},
		});

		expect(store.getState()).toEqual({
			counter: { count: 0 },
			user: { name: '' },
		});
	});

	it('should update only affected slice', () => {
		const rootReducer = combineReducers<AppState>({
			counter: counterReducer,
			user: userReducer,
		});

		const store = createStore({
			reducer: rootReducer,
			initialState: {
				counter: { count: 0 },
				user: { name: '' },
			},
		});

		store.dispatch({ type: 'INCREMENT' });

		expect(store.getState()).toEqual({
			counter: { count: 1 },
			user: { name: '' },
		});

		store.dispatch({ type: 'SET_NAME', payload: 'Alice' });

		expect(store.getState()).toEqual({
			counter: { count: 1 },
			user: { name: 'Alice' },
		});
	});
});

describe('Game Slice', () => {
	const testGame: Game = {
		id: 'game-1',
		title: 'Test Game',
		description: 'A test game',
		type: 'web',
		thumbnailUrl: 'test.jpg',
		config: { url: 'http://test.com' },
	};

	const testGame2: Game = {
		id: 'game-2',
		title: 'Another Game',
		description: 'Another test game',
		type: 'python',
		thumbnailUrl: 'test2.jpg',
	};

	let store: ReturnType<typeof createStore<GameState>>;

	beforeEach(() => {
		store = createStore({
			reducer: gameReducer,
			initialState: initialGameState,
		});
	});

	it('should have correct initial state', () => {
		expect(store.getState()).toEqual(initialGameState);
	});

	it('should set games', () => {
		store.dispatch(gameActions.setGames([testGame, testGame2]));

		const state = store.getState();
		expect(state.games).toEqual([testGame, testGame2]);
		expect(state.filteredGames).toEqual([testGame, testGame2]);
		expect(state.loading).toBe(false);
		expect(state.error).toBeNull();
	});

	it('should set current game', () => {
		store.dispatch(gameActions.setCurrentGame('game-1'));
		expect(store.getState().currentGameId).toBe('game-1');
	});

	it('should set loading state', () => {
		store.dispatch(gameActions.setLoading(true));
		expect(store.getState().loading).toBe(true);

		store.dispatch(gameActions.setLoading(false));
		expect(store.getState().loading).toBe(false);
	});

	it('should set and clear error', () => {
		store.dispatch(gameActions.setError('Test error'));
		expect(store.getState().error).toBe('Test error');
		expect(store.getState().loading).toBe(false);

		store.dispatch(gameActions.clearError());
		expect(store.getState().error).toBeNull();
	});

	it('should set search query', () => {
		store.dispatch(gameActions.setSearchQuery('test query'));
		expect(store.getState().searchQuery).toBe('test query');
	});

	it('should filter games', () => {
		store.dispatch(gameActions.setGames([testGame, testGame2]));
		store.dispatch(gameActions.filterGames([testGame]));

		expect(store.getState().filteredGames).toEqual([testGame]);
		expect(store.getState().games).toEqual([testGame, testGame2]); // Original list unchanged
	});

	it('should add game', () => {
		store.dispatch(gameActions.addGame(testGame));

		expect(store.getState().games).toEqual([testGame]);
		expect(store.getState().filteredGames).toEqual([testGame]);
	});

	it('should update game', () => {
		store.dispatch(gameActions.setGames([testGame]));

		const updatedGame = { ...testGame, title: 'Updated Title' };
		store.dispatch(gameActions.updateGame(updatedGame));

		expect(store.getState().games[0].title).toBe('Updated Title');
		expect(store.getState().filteredGames[0].title).toBe('Updated Title');
	});

	it('should remove game', () => {
		store.dispatch(gameActions.setGames([testGame, testGame2]));
		store.dispatch(gameActions.setCurrentGame('game-1'));

		store.dispatch(gameActions.removeGame('game-1'));

		expect(store.getState().games).toEqual([testGame2]);
		expect(store.getState().filteredGames).toEqual([testGame2]);
		expect(store.getState().currentGameId).toBeNull();
	});

	it('should maintain immutability', () => {
		store.dispatch(gameActions.setGames([testGame]));
		const state1 = store.getState();

		store.dispatch(gameActions.setGames([testGame, testGame2]));
		const state2 = store.getState();

		// States should be different objects
		expect(state1).not.toBe(state2);
		expect(state1.games).not.toBe(state2.games);

		// Original state should be unchanged
		expect(state1.games).toEqual([testGame]);
		expect(state2.games).toEqual([testGame, testGame2]);
	});
});
