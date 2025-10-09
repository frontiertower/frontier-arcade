/**
 * WebGameManager - Manages web-based game lifecycle
 *
 * Handles iframe creation, session management, and exit callbacks for web games
 */

import { browser } from '$app/environment';
import type {
	GameSession,
	GameExitEvent,
	GameLaunchOptions,
	WebGameConfig,
	GameMessageEvent,
	GameIntegrationCallbacks
} from './types';

export class WebGameManager {
	private currentSession: GameSession | null = null;
	private gameFrame: HTMLIFrameElement | null = null;
	private messageHandler: ((event: MessageEvent) => void) | null = null;
	private callbacks: GameIntegrationCallbacks = {};

	constructor(callbacks?: GameIntegrationCallbacks) {
		this.callbacks = callbacks || {};
	}

	/**
	 * Launch a web game in fullscreen iframe
	 */
	async launchWebGame(
		gameId: string,
		gameTitle: string,
		config: WebGameConfig,
		options: GameLaunchOptions = {}
	): Promise<string> {
		if (!browser) {
			throw new Error('WebGameManager can only run in browser environment');
		}

		// Stop current game if running
		if (this.currentSession) {
			await this.stopCurrentGame();
		}

		// Create session (use custom sessionId if provided)
		const sessionId = options.sessionId || this.generateSessionId();
		this.currentSession = {
			sessionId,
			gameId,
			gameTitle,
			startTime: new Date(),
			active: true
		};

		// Create iframe
		this.gameFrame = this.createGameFrame(gameId, gameTitle, config, {
			...options,
			sessionId
		});

		// Setup exit callback listener
		this.setupMessageListener();

		// Add frame to DOM
		document.body.appendChild(this.gameFrame);

		// Trigger onLaunch callback
		this.callbacks.onLaunch?.(sessionId);

		return sessionId;
	}

	/**
	 * Stop the currently running web game
	 */
	async stopCurrentGame(): Promise<void> {
		if (!this.currentSession) {
			return;
		}

		const sessionId = this.currentSession.sessionId;

		// Remove iframe
		if (this.gameFrame) {
			this.gameFrame.remove();
			this.gameFrame = null;
		}

		// Remove message listener
		this.cleanupMessageListener();

		// Mark session as inactive
		if (this.currentSession) {
			this.currentSession.active = false;
		}

		// Trigger onExit callback
		this.callbacks.onExit?.(sessionId);

		this.currentSession = null;
	}

	/**
	 * Return to portal (user-initiated or automatic)
	 */
	returnToPortal(): void {
		this.stopCurrentGame();

		// Return focus to portal
		if (browser) {
			window.focus();
			document.body.focus();
		}
	}

	/**
	 * Get current session info
	 */
	getCurrentSession(): GameSession | null {
		return this.currentSession;
	}

	/**
	 * Check if a game is currently running
	 */
	isGameRunning(): boolean {
		return this.currentSession !== null && this.currentSession.active;
	}

	/**
	 * Create iframe element for web game
	 */
	private createGameFrame(
		gameId: string,
		gameTitle: string,
		config: WebGameConfig,
		options: GameLaunchOptions
	): HTMLIFrameElement {
		const frame = document.createElement('iframe');

		// Build game URL with session and exit callback
		const gameUrl = this.buildGameUrl(gameId, config, options);

		frame.id = `game-frame-${gameId}`;
		frame.src = gameUrl;
		frame.title = gameTitle;

		// Fullscreen styling
		frame.style.cssText = `
			position: fixed;
			top: 0;
			left: 0;
			width: 100vw;
			height: 100vh;
			border: none;
			z-index: 10000;
			background: #000;
		`;

		// Allow features for game functionality
		const allowFeatures = config.allowFeatures || [
			'gamepad',
			'fullscreen',
			'autoplay',
			'web-share'
		];
		frame.allow = allowFeatures.join('; ');

		// Enable fullscreen API
		frame.setAttribute('allowfullscreen', 'true');

		return frame;
	}

	/**
	 * Build game URL with exit callback and session info
	 */
	private buildGameUrl(
		gameId: string,
		config: WebGameConfig,
		options: GameLaunchOptions
	): string {
		const baseUrl = config.baseUrl || `http://localhost:${config.port}`;
		const exitUrl = config.exitUrl || `${window.location.origin}/api/game/exit`;

		const params = new URLSearchParams({
			session_id: options.sessionId || this.generateSessionId(),
			exit_url: exitUrl,
			game_id: gameId,
			fullscreen: String(options.fullscreen !== false),
			sound: String(options.enableSound !== false)
		});

		return `${baseUrl}?${params.toString()}`;
	}

	/**
	 * Setup postMessage listener for game exit events
	 */
	private setupMessageListener(): void {
		if (!browser) return;

		this.messageHandler = (event: MessageEvent) => {
			// Validate origin (should be from game server)
			// In production, validate against known game origins

			try {
				const data = event.data as GameExitEvent;

				if (data.type === 'game_exit') {
					console.log('[WebGameManager] Game exit requested:', data);
					this.returnToPortal();
				}
			} catch (error) {
				console.error('[WebGameManager] Error processing game message:', error);
			}
		};

		window.addEventListener('message', this.messageHandler);
	}

	/**
	 * Remove message listener
	 */
	private cleanupMessageListener(): void {
		if (this.messageHandler && browser) {
			window.removeEventListener('message', this.messageHandler);
			this.messageHandler = null;
		}
	}

	/**
	 * Generate unique session ID
	 */
	private generateSessionId(): string {
		const timestamp = Date.now();
		const random = Math.random().toString(36).substring(2, 9);
		return `session-${timestamp}-${random}`;
	}

	/**
	 * Cleanup on destroy
	 */
	destroy(): void {
		this.stopCurrentGame();
		this.cleanupMessageListener();
	}
}

// Singleton instance for app-wide use
let webGameManagerInstance: WebGameManager | null = null;

export function getWebGameManager(callbacks?: GameIntegrationCallbacks): WebGameManager {
	if (!webGameManagerInstance) {
		webGameManagerInstance = new WebGameManager(callbacks);
	}
	return webGameManagerInstance;
}

export function resetWebGameManager(): void {
	if (webGameManagerInstance) {
		webGameManagerInstance.destroy();
		webGameManagerInstance = null;
	}
}
