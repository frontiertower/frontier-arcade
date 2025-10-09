/**
 * Types for game integration (Python and Web games)
 */

export interface GameSession {
	sessionId: string;
	gameId: string;
	gameTitle: string;
	startTime: Date;
	active: boolean;
}

export interface GameExitEvent {
	type: 'game_exit';
	sessionId?: string;
	reason?: 'user_exit' | 'game_complete' | 'error';
}

export interface GameLaunchOptions {
	fullscreen?: boolean;
	enableSound?: boolean;
	sessionId?: string;
}

export interface WebGameConfig {
	port: number;
	baseUrl?: string;
	exitUrl?: string;
	allowFeatures?: string[];
}

export type GameMessageEvent = MessageEvent<GameExitEvent>;

export interface GameIntegrationCallbacks {
	onLaunch?: (sessionId: string) => void;
	onExit?: (sessionId: string) => void;
	onError?: (error: Error) => void;
}
