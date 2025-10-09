/**
 * Game State Slice
 *
 * State management for game data with actions and reducer.
 */

import type { Action, Reducer, ActionCreator } from '../types';
import type { Game } from '$lib/stores/games.svelte';

/**
 * Game state shape
 */
export interface GameState {
	games: Game[];
	currentGameId: string | null;
	loading: boolean;
	error: string | null;
	searchQuery: string;
	filteredGames: Game[];
}

/**
 * Initial state
 */
export const initialGameState: GameState = {
	games: [],
	currentGameId: null,
	loading: false,
	error: null,
	searchQuery: '',
	filteredGames: [],
};

/**
 * Action types
 */
export enum GameActionTypes {
	SET_GAMES = 'game/setGames',
	SET_CURRENT_GAME = 'game/setCurrentGame',
	SET_LOADING = 'game/setLoading',
	SET_ERROR = 'game/setError',
	CLEAR_ERROR = 'game/clearError',
	SET_SEARCH_QUERY = 'game/setSearchQuery',
	FILTER_GAMES = 'game/filterGames',
	ADD_GAME = 'game/addGame',
	UPDATE_GAME = 'game/updateGame',
	REMOVE_GAME = 'game/removeGame',
}

/**
 * Action creators
 */
export const gameActions = {
	setGames: ((games: Game[]) => ({
		type: GameActionTypes.SET_GAMES,
		payload: games,
	})) as ActionCreator<GameActionTypes.SET_GAMES, Game[]>,

	setCurrentGame: ((gameId: string | null) => ({
		type: GameActionTypes.SET_CURRENT_GAME,
		payload: gameId,
	})) as ActionCreator<GameActionTypes.SET_CURRENT_GAME, string | null>,

	setLoading: ((loading: boolean) => ({
		type: GameActionTypes.SET_LOADING,
		payload: loading,
	})) as ActionCreator<GameActionTypes.SET_LOADING, boolean>,

	setError: ((error: string) => ({
		type: GameActionTypes.SET_ERROR,
		payload: error,
	})) as ActionCreator<GameActionTypes.SET_ERROR, string>,

	clearError: (() => ({
		type: GameActionTypes.CLEAR_ERROR,
	})) as ActionCreator<GameActionTypes.CLEAR_ERROR>,

	setSearchQuery: ((query: string) => ({
		type: GameActionTypes.SET_SEARCH_QUERY,
		payload: query,
	})) as ActionCreator<GameActionTypes.SET_SEARCH_QUERY, string>,

	filterGames: ((games: Game[]) => ({
		type: GameActionTypes.FILTER_GAMES,
		payload: games,
	})) as ActionCreator<GameActionTypes.FILTER_GAMES, Game[]>,

	addGame: ((game: Game) => ({
		type: GameActionTypes.ADD_GAME,
		payload: game,
	})) as ActionCreator<GameActionTypes.ADD_GAME, Game>,

	updateGame: ((game: Game) => ({
		type: GameActionTypes.UPDATE_GAME,
		payload: game,
	})) as ActionCreator<GameActionTypes.UPDATE_GAME, Game>,

	removeGame: ((gameId: string) => ({
		type: GameActionTypes.REMOVE_GAME,
		payload: gameId,
	})) as ActionCreator<GameActionTypes.REMOVE_GAME, string>,
};

/**
 * Game reducer
 */
export const gameReducer: Reducer<GameState> = (
	state = initialGameState,
	action: Action
): GameState => {
	switch (action.type) {
		case GameActionTypes.SET_GAMES:
			return {
				...state,
				games: action.payload,
				filteredGames: action.payload,
				loading: false,
				error: null,
			};

		case GameActionTypes.SET_CURRENT_GAME:
			return {
				...state,
				currentGameId: action.payload,
			};

		case GameActionTypes.SET_LOADING:
			return {
				...state,
				loading: action.payload,
			};

		case GameActionTypes.SET_ERROR:
			return {
				...state,
				error: action.payload,
				loading: false,
			};

		case GameActionTypes.CLEAR_ERROR:
			return {
				...state,
				error: null,
			};

		case GameActionTypes.SET_SEARCH_QUERY:
			return {
				...state,
				searchQuery: action.payload,
			};

		case GameActionTypes.FILTER_GAMES:
			return {
				...state,
				filteredGames: action.payload,
			};

		case GameActionTypes.ADD_GAME:
			return {
				...state,
				games: [...state.games, action.payload],
				filteredGames: [...state.filteredGames, action.payload],
			};

		case GameActionTypes.UPDATE_GAME: {
			const updatedGames = state.games.map((game) =>
				game.id === action.payload.id ? action.payload : game
			);
			const updatedFiltered = state.filteredGames.map((game) =>
				game.id === action.payload.id ? action.payload : game
			);
			return {
				...state,
				games: updatedGames,
				filteredGames: updatedFiltered,
			};
		}

		case GameActionTypes.REMOVE_GAME:
			return {
				...state,
				games: state.games.filter((game) => game.id !== action.payload),
				filteredGames: state.filteredGames.filter((game) => game.id !== action.payload),
				currentGameId: state.currentGameId === action.payload ? null : state.currentGameId,
			};

		default:
			return state;
	}
};
