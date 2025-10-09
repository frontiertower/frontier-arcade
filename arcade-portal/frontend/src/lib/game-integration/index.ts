/**
 * Game Integration Module
 * Exports for Python and Web game management
 */

export { WebGameManager, getWebGameManager, resetWebGameManager } from './WebGameManager';
export type {
	GameSession,
	GameExitEvent,
	GameLaunchOptions,
	WebGameConfig,
	GameMessageEvent,
	GameIntegrationCallbacks
} from './types';
