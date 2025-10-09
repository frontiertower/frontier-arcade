/**
 * Tests for WebGameManager
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { WebGameManager } from './WebGameManager';
import type { GameIntegrationCallbacks, WebGameConfig } from './types';

describe('WebGameManager', () => {
	let manager: WebGameManager;
	let callbacks: GameIntegrationCallbacks;

	beforeEach(() => {
		// Mock DOM environment
		document.body.innerHTML = '';

		// Setup callbacks with spies
		callbacks = {
			onLaunch: vi.fn(),
			onExit: vi.fn(),
			onError: vi.fn()
		};

		manager = new WebGameManager(callbacks);
	});

	afterEach(() => {
		manager.destroy();
		document.body.innerHTML = '';
	});

	describe('launchWebGame', () => {
		it('should create an iframe and append to body', async () => {
			const config: WebGameConfig = { port: 3001 };

			await manager.launchWebGame('test-game', 'Test Game', config);

			const iframe = document.querySelector('iframe');
			expect(iframe).toBeTruthy();
			expect(iframe?.id).toBe('game-frame-test-game');
			expect(iframe?.title).toBe('Test Game');
		});

		it('should create session with correct properties', async () => {
			const config: WebGameConfig = { port: 3001 };

			const sessionId = await manager.launchWebGame('test-game', 'Test Game', config);

			const session = manager.getCurrentSession();
			expect(session).toBeTruthy();
			expect(session?.sessionId).toBe(sessionId);
			expect(session?.gameId).toBe('test-game');
			expect(session?.gameTitle).toBe('Test Game');
			expect(session?.active).toBe(true);
		});

		it('should call onLaunch callback', async () => {
			const config: WebGameConfig = { port: 3001 };

			const sessionId = await manager.launchWebGame('test-game', 'Test Game', config);

			expect(callbacks.onLaunch).toHaveBeenCalledWith(sessionId);
		});

		it('should set iframe src with correct query parameters', async () => {
			const config: WebGameConfig = { port: 3001 };

			await manager.launchWebGame('test-game', 'Test Game', config);

			const iframe = document.querySelector('iframe');
			const url = new URL(iframe?.src || '');

			expect(url.searchParams.get('game_id')).toBe('test-game');
			expect(url.searchParams.get('fullscreen')).toBe('true');
			expect(url.searchParams.get('sound')).toBe('true');
			expect(url.searchParams.get('session_id')).toBeTruthy();
		});

		it('should use custom baseUrl if provided', async () => {
			const config: WebGameConfig = {
				port: 3001,
				baseUrl: 'http://custom-host:4000'
			};

			await manager.launchWebGame('test-game', 'Test Game', config);

			const iframe = document.querySelector('iframe');
			const url = new URL(iframe?.src || '');

			expect(url.origin).toBe('http://custom-host:4000');
		});

		it('should stop current game before launching new one', async () => {
			const config: WebGameConfig = { port: 3001 };

			const session1 = await manager.launchWebGame('game-1', 'Game 1', config);
			expect(manager.isGameRunning()).toBe(true);

			const session2 = await manager.launchWebGame('game-2', 'Game 2', config);
			expect(session1).not.toBe(session2);
			expect(manager.getCurrentSession()?.gameId).toBe('game-2');
		});

		it('should apply fullscreen styling to iframe', async () => {
			const config: WebGameConfig = { port: 3001 };

			await manager.launchWebGame('test-game', 'Test Game', config);

			const iframe = document.querySelector('iframe') as HTMLIFrameElement;
			expect(iframe.style.position).toBe('fixed');
			expect(iframe.style.width).toBe('100vw');
			expect(iframe.style.height).toBe('100vh');
			expect(iframe.style.zIndex).toBe('10000');
		});

		it('should set allow attribute with game features', async () => {
			const config: WebGameConfig = {
				port: 3001,
				allowFeatures: ['gamepad', 'fullscreen', 'autoplay']
			};

			await manager.launchWebGame('test-game', 'Test Game', config);

			const iframe = document.querySelector('iframe');
			expect(iframe?.allow).toBe('gamepad; fullscreen; autoplay');
		});
	});

	describe('stopCurrentGame', () => {
		it('should remove iframe from DOM', async () => {
			const config: WebGameConfig = { port: 3001 };

			await manager.launchWebGame('test-game', 'Test Game', config);
			expect(document.querySelector('iframe')).toBeTruthy();

			await manager.stopCurrentGame();
			expect(document.querySelector('iframe')).toBeFalsy();
		});

		it('should call onExit callback with session ID', async () => {
			const config: WebGameConfig = { port: 3001 };

			const sessionId = await manager.launchWebGame('test-game', 'Test Game', config);
			await manager.stopCurrentGame();

			expect(callbacks.onExit).toHaveBeenCalledWith(sessionId);
		});

		it('should clear current session', async () => {
			const config: WebGameConfig = { port: 3001 };

			await manager.launchWebGame('test-game', 'Test Game', config);
			await manager.stopCurrentGame();

			expect(manager.getCurrentSession()).toBeNull();
			expect(manager.isGameRunning()).toBe(false);
		});

		it('should do nothing if no game is running', async () => {
			await manager.stopCurrentGame();

			expect(callbacks.onExit).not.toHaveBeenCalled();
		});
	});

	describe('returnToPortal', () => {
		it('should stop current game and focus window', async () => {
			const config: WebGameConfig = { port: 3001 };

			await manager.launchWebGame('test-game', 'Test Game', config);
			manager.returnToPortal();

			expect(document.querySelector('iframe')).toBeFalsy();
			expect(manager.isGameRunning()).toBe(false);
		});
	});

	describe('message listener', () => {
		it('should handle game_exit message', async () => {
			const config: WebGameConfig = { port: 3001 };

			await manager.launchWebGame('test-game', 'Test Game', config);

			// Simulate game sending exit message
			window.postMessage({ type: 'game_exit' }, '*');

			// Wait for async message handling
			await new Promise((resolve) => setTimeout(resolve, 0));

			expect(document.querySelector('iframe')).toBeFalsy();
			expect(manager.isGameRunning()).toBe(false);
		});

		it('should ignore non-game messages', async () => {
			const config: WebGameConfig = { port: 3001 };

			await manager.launchWebGame('test-game', 'Test Game', config);

			// Simulate non-game message
			window.postMessage({ type: 'other_message' }, '*');

			await new Promise((resolve) => setTimeout(resolve, 0));

			expect(document.querySelector('iframe')).toBeTruthy();
			expect(manager.isGameRunning()).toBe(true);
		});
	});

	describe('isGameRunning', () => {
		it('should return false when no game is active', () => {
			expect(manager.isGameRunning()).toBe(false);
		});

		it('should return true when game is active', async () => {
			const config: WebGameConfig = { port: 3001 };

			await manager.launchWebGame('test-game', 'Test Game', config);
			expect(manager.isGameRunning()).toBe(true);
		});

		it('should return false after stopping game', async () => {
			const config: WebGameConfig = { port: 3001 };

			await manager.launchWebGame('test-game', 'Test Game', config);
			await manager.stopCurrentGame();
			expect(manager.isGameRunning()).toBe(false);
		});
	});

	describe('destroy', () => {
		it('should clean up all resources', async () => {
			const config: WebGameConfig = { port: 3001 };

			await manager.launchWebGame('test-game', 'Test Game', config);
			manager.destroy();

			expect(document.querySelector('iframe')).toBeFalsy();
			expect(manager.getCurrentSession()).toBeNull();
		});
	});

	describe('session ID generation', () => {
		it('should generate unique session IDs', async () => {
			const config: WebGameConfig = { port: 3001 };

			const session1 = await manager.launchWebGame('game-1', 'Game 1', config);
			manager.destroy();

			manager = new WebGameManager(callbacks);
			const session2 = await manager.launchWebGame('game-2', 'Game 2', config);

			expect(session1).not.toBe(session2);
			expect(session1).toMatch(/^session-\d+-[a-z0-9]+$/);
			expect(session2).toMatch(/^session-\d+-[a-z0-9]+$/);
		});
	});

	describe('custom launch options', () => {
		it('should respect fullscreen option', async () => {
			const config: WebGameConfig = { port: 3001 };

			await manager.launchWebGame('test-game', 'Test Game', config, {
				fullscreen: false
			});

			const iframe = document.querySelector('iframe');
			const url = new URL(iframe?.src || '');

			expect(url.searchParams.get('fullscreen')).toBe('false');
		});

		it('should respect enableSound option', async () => {
			const config: WebGameConfig = { port: 3001 };

			await manager.launchWebGame('test-game', 'Test Game', config, {
				enableSound: false
			});

			const iframe = document.querySelector('iframe');
			const url = new URL(iframe?.src || '');

			expect(url.searchParams.get('sound')).toBe('false');
		});

		it('should use custom session ID if provided', async () => {
			const config: WebGameConfig = { port: 3001 };
			const customSessionId = 'custom-session-123';

			await manager.launchWebGame('test-game', 'Test Game', config, {
				sessionId: customSessionId
			});

			const iframe = document.querySelector('iframe');
			const url = new URL(iframe?.src || '');

			expect(url.searchParams.get('session_id')).toBe(customSessionId);
		});
	});
});
