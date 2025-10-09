/**
 * State Management Types
 *
 * Core interfaces for the Store pattern with middleware support.
 */

/**
 * Base action interface
 */
export interface Action<T = string, P = any> {
	type: T;
	payload?: P;
}

/**
 * Action creator function
 */
export type ActionCreator<T = string, P = any> = (payload?: P) => Action<T, P>;

/**
 * Reducer function - pure function that returns new state
 */
export type Reducer<S = any> = (state: S, action: Action) => S;

/**
 * Listener callback for state changes
 */
export type Listener<S = any> = (state: S) => void;

/**
 * Middleware function
 */
export type Middleware<S = any> = (
	store: IStore<S>
) => (next: (action: Action) => void) => (action: Action) => void;

/**
 * Store interface
 */
export interface IStore<S = any> {
	/**
	 * Get current state
	 */
	getState(): S;

	/**
	 * Dispatch an action
	 */
	dispatch(action: Action): void;

	/**
	 * Subscribe to state changes
	 */
	subscribe(listener: Listener<S>): () => void;

	/**
	 * Add middleware to the store
	 */
	use(middleware: Middleware<S>): void;

	/**
	 * Replace the reducer (useful for code splitting)
	 */
	replaceReducer(reducer: Reducer<S>): void;
}

/**
 * Store configuration
 */
export interface StoreConfig<S = any> {
	reducer: Reducer<S>;
	initialState: S;
	middleware?: Middleware<S>[];
}
