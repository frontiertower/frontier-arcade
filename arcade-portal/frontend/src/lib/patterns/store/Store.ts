/**
 * Store Implementation
 *
 * Redux-inspired store with middleware support.
 */

import type { Action, Reducer, Listener, Middleware, IStore, StoreConfig } from './types';

export class Store<S = any> implements IStore<S> {
	private state: S;
	private reducer: Reducer<S>;
	private listeners: Set<Listener<S>> = new Set();
	private middlewares: Middleware<S>[] = [];
	private dispatchChain: (action: Action) => void;

	constructor(config: StoreConfig<S>) {
		this.state = config.initialState;
		this.reducer = config.reducer;
		this.middlewares = config.middleware || [];

		// Build middleware chain
		this.dispatchChain = this.buildDispatchChain();
	}

	getState(): S {
		return this.state;
	}

	dispatch(action: Action): void {
		this.dispatchChain(action);
	}

	subscribe(listener: Listener<S>): () => void {
		this.listeners.add(listener);

		// Return unsubscribe function
		return () => {
			this.listeners.delete(listener);
		};
	}

	use(middleware: Middleware<S>): void {
		this.middlewares.push(middleware);
		this.dispatchChain = this.buildDispatchChain();
	}

	replaceReducer(reducer: Reducer<S>): void {
		this.reducer = reducer;
	}

	/**
	 * Build middleware chain
	 */
	private buildDispatchChain(): (action: Action) => void {
		// Base dispatch function
		const baseDispatch = (action: Action) => {
			const newState = this.reducer(this.state, action);
			if (newState !== this.state) {
				this.state = newState;
				this.notifyListeners();
			}
		};

		// Apply middleware in reverse order
		let chain = baseDispatch;
		for (let i = this.middlewares.length - 1; i >= 0; i--) {
			const middleware = this.middlewares[i];
			const next = chain;
			chain = middleware(this)(next);
		}

		return chain;
	}

	/**
	 * Notify all listeners of state change
	 */
	private notifyListeners(): void {
		this.listeners.forEach((listener) => listener(this.state));
	}
}

/**
 * Helper function to create a store
 */
export function createStore<S>(config: StoreConfig<S>): IStore<S> {
	return new Store<S>(config);
}

/**
 * Helper to combine multiple reducers
 */
export function combineReducers<S>(reducers: {
	[K in keyof S]: Reducer<S[K]>;
}): Reducer<S> {
	return (state: S, action: Action): S => {
		let hasChanged = false;
		const nextState = {} as S;

		for (const key in reducers) {
			const reducer = reducers[key];
			const previousStateForKey = state[key];
			const nextStateForKey = reducer(previousStateForKey, action);

			nextState[key] = nextStateForKey;
			hasChanged = hasChanged || nextStateForKey !== previousStateForKey;
		}

		return hasChanged ? nextState : state;
	};
}
