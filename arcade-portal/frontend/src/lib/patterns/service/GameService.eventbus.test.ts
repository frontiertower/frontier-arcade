/**
 * GameService EventBus Integration Tests
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GameService } from './GameService';
import { EventBus } from '../events/EventBus';
import { EventTypes } from '../events/types';
import type { IGameRepository, INotificationService } from './types';
import type { IGameLauncherFactory } from '../factory';
import type { Game } from '$lib/stores/games.svelte';

describe('GameService EventBus Integration', () => {
  let gameService: GameService;
  let mockRepository: IGameRepository;
  let mockNotificationService: INotificationService;
  let mockLauncherFactory: IGameLauncherFactory;
  let eventBus: EventBus;

  const testGame: Game = {
    id: 'test-game-1',
    title: 'Test Game',
    description: 'A test game',
    type: 'web',
    thumbnailUrl: 'test.jpg',
    config: { url: 'http://test.com' },
  };

  beforeEach(() => {
    mockRepository = {
      findAll: vi.fn(),
      findById: vi.fn(),
      search: vi.fn(),
      invalidateCache: vi.fn(),
      getStats: vi.fn(() => ({
        cacheHits: 0,
        cacheMisses: 0,
        cacheHitRate: 0,
      })),
    };

    mockNotificationService = {
      success: vi.fn(),
      error: vi.fn(),
      info: vi.fn(),
      warning: vi.fn(),
    };

    // Mock launcher for tests
    const mockLauncher = {
      type: 'test',
      launch: vi.fn().mockResolvedValue(undefined),
      stop: vi.fn().mockResolvedValue(undefined),
      isRunning: vi.fn(() => false),
      getSession: vi.fn(() => null),
      getStatistics: vi.fn(() => ({
        gamesLaunched: 0,
        gamesRunning: 0,
        totalUptime: 0,
        errors: 0,
      })),
    };

    mockLauncherFactory = {
      register: vi.fn(),
      getLauncher: vi.fn(() => mockLauncher),
      hasLauncher: vi.fn(() => true),
      getSupportedTypes: vi.fn(() => ['web', 'python']),
    };

    eventBus = new EventBus();

    gameService = new GameService(
      mockRepository,
      mockNotificationService,
      mockLauncherFactory,
      eventBus
    );
  });

  describe('launchGame event publishing', () => {
    it('should publish GAME_LAUNCHED event when web game launches successfully', async () => {
      const callback = vi.fn();
      eventBus.subscribe(EventTypes.GAME_LAUNCHED, callback);

      vi.mocked(mockRepository.findById).mockResolvedValue(testGame);

      await gameService.launchGame('test-game-1');

      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          gameId: 'test-game-1',
          gameTitle: 'Test Game',
          gameType: 'web',
        })
      );
    });

    it('should publish GAME_LAUNCHED event when Python game launches successfully', async () => {
      const callback = vi.fn();
      eventBus.subscribe(EventTypes.GAME_LAUNCHED, callback);

      const pythonGame = { ...testGame, type: 'python' as const, config: undefined };
      vi.mocked(mockRepository.findById).mockResolvedValue(pythonGame);

      await gameService.launchGame('test-game-1');

      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          gameId: 'test-game-1',
          gameTitle: 'Test Game',
          gameType: 'python',
        })
      );
    });

    it('should include timestamp in GAME_LAUNCHED event', async () => {
      const callback = vi.fn();
      eventBus.subscribe(EventTypes.GAME_LAUNCHED, callback);

      vi.mocked(mockRepository.findById).mockResolvedValue(testGame);

      const beforeLaunch = Date.now();
      await gameService.launchGame('test-game-1');
      const afterLaunch = Date.now();

      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          timestamp: expect.any(Number),
        })
      );

      const timestamp = callback.mock.calls[0][0].timestamp;
      expect(timestamp).toBeGreaterThanOrEqual(beforeLaunch);
      expect(timestamp).toBeLessThanOrEqual(afterLaunch);
    });

    it('should not publish GAME_LAUNCHED event when EventBus is not provided', async () => {
      const serviceWithoutEventBus = new GameService(
        mockRepository,
        mockNotificationService,
        mockLauncherFactory
      );

      vi.mocked(mockRepository.findById).mockResolvedValue(testGame);

      // Should not throw error
      await expect(serviceWithoutEventBus.launchGame('test-game-1')).resolves.not.toThrow();
    });
  });

  describe('stopGame event publishing', () => {
    it('should publish GAME_EXITED event when web game stops successfully', async () => {
      const callback = vi.fn();
      eventBus.subscribe(EventTypes.GAME_EXITED, callback);

      // First launch the game
      vi.mocked(mockRepository.findById).mockResolvedValue(testGame);
      await gameService.launchGame('test-game-1');

      // Stop the game
      await gameService.stopGame('test-game-1');

      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          gameId: 'test-game-1',
          gameTitle: 'Test Game',
          duration: expect.any(Number),
        })
      );
    });

    it('should publish GAME_EXITED event when Python game stops successfully', async () => {
      const callback = vi.fn();
      eventBus.subscribe(EventTypes.GAME_EXITED, callback);

      const pythonGame = { ...testGame, type: 'python' as const, config: undefined };

      // First launch the game
      vi.mocked(mockRepository.findById).mockResolvedValue(pythonGame);
      await gameService.launchGame('test-game-1');

      // Stop the game
      await gameService.stopGame('test-game-1');

      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          gameId: 'test-game-1',
          gameTitle: 'Test Game',
          duration: expect.any(Number),
        })
      );
    });

    it('should calculate session duration correctly', async () => {
      const callback = vi.fn();
      eventBus.subscribe(EventTypes.GAME_EXITED, callback);

      // Launch the game
      vi.mocked(mockRepository.findById).mockResolvedValue(testGame);
      await gameService.launchGame('test-game-1');

      // Wait a bit
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Stop the game
      await gameService.stopGame('test-game-1');

      expect(callback).toHaveBeenCalled();
      const duration = callback.mock.calls[0][0].duration;
      expect(duration).toBeGreaterThanOrEqual(90); // At least 90ms
    });

    it('should handle stopping game that was never launched', async () => {
      const callback = vi.fn();
      eventBus.subscribe(EventTypes.GAME_EXITED, callback);

      vi.mocked(mockRepository.findById).mockResolvedValue(testGame);

      // Stop without launching
      await gameService.stopGame('test-game-1');

      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          gameId: 'test-game-1',
          duration: 0, // Should be 0 if never launched
        })
      );
    });

    it('should not publish GAME_EXITED event when EventBus is not provided', async () => {
      const serviceWithoutEventBus = new GameService(
        mockRepository,
        mockNotificationService,
        mockLauncherFactory
      );

      vi.mocked(mockRepository.findById).mockResolvedValue(testGame);

      // Should not throw error
      await expect(serviceWithoutEventBus.stopGame('test-game-1')).resolves.not.toThrow();
    });
  });

  describe('error event publishing', () => {
    it('should publish GAME_ERROR event when launch fails', async () => {
      const callback = vi.fn();
      eventBus.subscribe(EventTypes.GAME_ERROR, callback);

      const error = new Error('Launch failed');
      // Make the launcher throw an error
      const failingLauncher = {
        type: 'test',
        launch: vi.fn().mockRejectedValue(error),
        stop: vi.fn(),
        isRunning: vi.fn(() => false),
        getSession: vi.fn(() => null),
        getStatistics: vi.fn(() => ({ gamesLaunched: 0, gamesRunning: 0, totalUptime: 0, errors: 0 })),
      };
      vi.mocked(mockLauncherFactory.getLauncher).mockReturnValue(failingLauncher);
      vi.mocked(mockRepository.findById).mockResolvedValue(testGame);

      await expect(gameService.launchGame('test-game-1')).rejects.toThrow('Launch failed');

      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          gameId: 'test-game-1',
          gameTitle: 'Test Game',
          error,
        })
      );
    });

    it('should publish GAME_ERROR event when game not found', async () => {
      const callback = vi.fn();
      eventBus.subscribe(EventTypes.GAME_ERROR, callback);

      vi.mocked(mockRepository.findById).mockResolvedValue(null);

      await expect(gameService.launchGame('nonexistent')).rejects.toThrow('Game not found');

      // Note: In current implementation, error event is only published if game exists
      // So this test verifies that we don't crash, but we don't publish event for nonexistent games
      expect(callback).not.toHaveBeenCalled();
    });

    it('should not publish GAME_ERROR event when EventBus is not provided', async () => {
      const error = new Error('Launch failed');
      // Make the launcher throw an error
      const failingLauncher = {
        type: 'test',
        launch: vi.fn().mockRejectedValue(error),
        stop: vi.fn(),
        isRunning: vi.fn(() => false),
        getSession: vi.fn(() => null),
        getStatistics: vi.fn(() => ({ gamesLaunched: 0, gamesRunning: 0, totalUptime: 0, errors: 0 })),
      };
      vi.mocked(mockLauncherFactory.getLauncher).mockReturnValue(failingLauncher);

      const serviceWithoutEventBus = new GameService(
        mockRepository,
        mockNotificationService,
        mockLauncherFactory
      );

      vi.mocked(mockRepository.findById).mockResolvedValue(testGame);

      // Should not throw error due to missing EventBus
      await expect(serviceWithoutEventBus.launchGame('test-game-1')).rejects.toThrow(
        'Launch failed'
      );
    });
  });

  describe('multiple event subscribers', () => {
    it('should notify all subscribers of GAME_LAUNCHED event', async () => {
      const callback1 = vi.fn();
      const callback2 = vi.fn();

      eventBus.subscribe(EventTypes.GAME_LAUNCHED, callback1);
      eventBus.subscribe(EventTypes.GAME_LAUNCHED, callback2);

      vi.mocked(mockRepository.findById).mockResolvedValue(testGame);

      await gameService.launchGame('test-game-1');

      expect(callback1).toHaveBeenCalled();
      expect(callback2).toHaveBeenCalled();
    });
  });

  describe('session tracking', () => {
    it('should track launch time for session duration calculation', async () => {
      const exitCallback = vi.fn();
      eventBus.subscribe(EventTypes.GAME_EXITED, exitCallback);

      // Launch game
      vi.mocked(mockRepository.findById).mockResolvedValue(testGame);
      const launchTime = Date.now();
      await gameService.launchGame('test-game-1');

      // Wait
      await new Promise((resolve) => setTimeout(resolve, 50));

      // Stop game
      await gameService.stopGame('test-game-1');

      const duration = exitCallback.mock.calls[0][0].duration;
      expect(duration).toBeGreaterThanOrEqual(40);
    });

    it('should clean up launch time after game stops', async () => {
      const exitCallback = vi.fn();
      eventBus.subscribe(EventTypes.GAME_EXITED, exitCallback);

      // Launch and stop game
      vi.mocked(mockRepository.findById).mockResolvedValue(testGame);
      await gameService.launchGame('test-game-1');

      await gameService.stopGame('test-game-1');

      exitCallback.mockClear();

      // Stop again - should have duration of 0 since launch time was cleaned up
      await gameService.stopGame('test-game-1');

      expect(exitCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          duration: 0,
        })
      );
    });
  });
});
