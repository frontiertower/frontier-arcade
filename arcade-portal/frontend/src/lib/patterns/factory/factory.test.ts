/**
 * Factory Pattern Tests
 *
 * Tests for game launcher factory and implementations.
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { WebGameLauncher } from './WebGameLauncher';
import { PythonGameLauncher } from './PythonGameLauncher';
import { GameLauncherFactory } from './GameLauncherFactory';
import type { Game } from '$lib/stores/games.svelte';
import type { WebGameManager } from '$lib/game-integration';

// Mock WebGameManager module
vi.mock('$lib/game-integration', () => ({
  WebGameManager: {
    getInstance: vi.fn(() => ({
      launchWebGame: vi.fn(),
      stopCurrentGame: vi.fn(),
      getCurrentSession: vi.fn(() => null),
    })),
  },
}));

describe('WebGameLauncher', () => {
  let mockWebGameManager: WebGameManager;
  let launcher: WebGameLauncher;

  const webGame: Game = {
    id: 'web-game-1',
    title: 'Test Web Game',
    description: 'A test web game',
    type: 'web',
    thumbnailUrl: 'test.jpg',
    config: { url: 'http://example.com/game' },
  };

  beforeEach(() => {
    mockWebGameManager = {
      launchWebGame: vi.fn(),
      stopCurrentGame: vi.fn(),
      getCurrentSession: vi.fn(),
    } as unknown as WebGameManager;

    launcher = new WebGameLauncher(mockWebGameManager);
  });

  it('should have correct type', () => {
    expect(launcher.type).toBe('web');
  });

  it('should launch web game successfully', async () => {
    vi.mocked(mockWebGameManager.launchWebGame).mockResolvedValue();

    await launcher.launch(webGame, {
      enableFullscreen: true,
      enableSound: false,
    });

    expect(mockWebGameManager.launchWebGame).toHaveBeenCalledWith(
      'web-game-1',
      'Test Web Game',
      { url: 'http://example.com/game' },
      {
        enableFullscreen: true,
        enableSound: false,
      }
    );
  });

  it('should throw error for non-web games', async () => {
    const pythonGame: Game = {
      ...webGame,
      type: 'python',
      config: undefined,
    };

    await expect(launcher.launch(pythonGame)).rejects.toThrow(
      'WebGameLauncher cannot launch game of type: python'
    );
  });

  it('should track launched games in statistics', async () => {
    vi.mocked(mockWebGameManager.launchWebGame).mockResolvedValue();

    const statsBefore = launcher.getStatistics();
    expect(statsBefore.gamesLaunched).toBe(0);

    await launcher.launch(webGame);

    const statsAfter = launcher.getStatistics();
    expect(statsAfter.gamesLaunched).toBe(1);
  });

  it('should track errors in statistics', async () => {
    vi.mocked(mockWebGameManager.launchWebGame).mockRejectedValue(
      new Error('Launch failed')
    );

    const statsBefore = launcher.getStatistics();
    expect(statsBefore.errors).toBe(0);

    await expect(launcher.launch(webGame)).rejects.toThrow('Launch failed');

    const statsAfter = launcher.getStatistics();
    expect(statsAfter.errors).toBe(1);
  });

  it('should stop running game', async () => {
    vi.mocked(mockWebGameManager.getCurrentSession).mockReturnValue({
      gameId: 'web-game-1',
      gameTitle: 'Test Web Game',
      startTime: Date.now(),
    });
    vi.mocked(mockWebGameManager.stopCurrentGame).mockResolvedValue();

    await launcher.stop('web-game-1');

    expect(mockWebGameManager.stopCurrentGame).toHaveBeenCalled();
  });

  it('should gracefully handle stopping non-running game', async () => {
    vi.mocked(mockWebGameManager.getCurrentSession).mockReturnValue(null);

    // Should not throw
    await expect(launcher.stop('web-game-1')).resolves.not.toThrow();
    expect(mockWebGameManager.stopCurrentGame).not.toHaveBeenCalled();
  });

  it('should correctly report if game is running', () => {
    vi.mocked(mockWebGameManager.getCurrentSession).mockReturnValue({
      gameId: 'web-game-1',
      gameTitle: 'Test Web Game',
      startTime: Date.now(),
    });

    expect(launcher.isRunning('web-game-1')).toBe(true);
    expect(launcher.isRunning('other-game')).toBe(false);
  });

  it('should return session for running game', () => {
    const now = Date.now();
    vi.mocked(mockWebGameManager.getCurrentSession).mockReturnValue({
      gameId: 'web-game-1',
      gameTitle: 'Test Web Game',
      startTime: now,
    });

    const session = launcher.getSession('web-game-1');
    expect(session).toEqual({
      gameId: 'web-game-1',
      gameTitle: 'Test Web Game',
      startTime: now,
      launcher: 'web',
    });
  });

  it('should return null for non-running game', () => {
    vi.mocked(mockWebGameManager.getCurrentSession).mockReturnValue(null);

    const session = launcher.getSession('web-game-1');
    expect(session).toBeNull();
  });

  it('should calculate uptime in statistics', () => {
    const startTime = Date.now() - 5000; // 5 seconds ago
    vi.mocked(mockWebGameManager.getCurrentSession).mockReturnValue({
      gameId: 'web-game-1',
      gameTitle: 'Test Web Game',
      startTime,
    });

    const stats = launcher.getStatistics();
    expect(stats.gamesRunning).toBe(1);
    expect(stats.totalUptime).toBeGreaterThanOrEqual(4900);
  });
});

describe('PythonGameLauncher', () => {
  let launcher: PythonGameLauncher;

  const pythonGame: Game = {
    id: 'python-game-1',
    title: 'Test Python Game',
    description: 'A test Python game',
    type: 'python',
    thumbnailUrl: 'test.jpg',
  };

  beforeEach(() => {
    launcher = new PythonGameLauncher('');
    global.fetch = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should have correct type', () => {
    expect(launcher.type).toBe('python');
  });

  it('should launch Python game successfully', async () => {
    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({}),
    } as Response);

    await launcher.launch(pythonGame);

    expect(global.fetch).toHaveBeenCalledWith('/api/launch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game_id: 'python-game-1' }),
    });
  });

  it('should throw error for non-Python games', async () => {
    const webGame: Game = {
      ...pythonGame,
      type: 'web',
      config: { url: 'http://example.com' },
    };

    await expect(launcher.launch(webGame)).rejects.toThrow(
      'PythonGameLauncher cannot launch game of type: web'
    );
  });

  it('should handle launch failure', async () => {
    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ detail: 'Process failed' }),
    } as Response);

    await expect(launcher.launch(pythonGame)).rejects.toThrow('Process failed');
  });

  it('should track running sessions', async () => {
    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({}),
    } as Response);

    expect(launcher.isRunning('python-game-1')).toBe(false);

    await launcher.launch(pythonGame);

    expect(launcher.isRunning('python-game-1')).toBe(true);
  });

  it('should stop Python game successfully', async () => {
    // First launch the game
    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({}),
    } as Response);
    await launcher.launch(pythonGame);

    // Then stop it
    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({}),
    } as Response);
    await launcher.stop('python-game-1');

    expect(global.fetch).toHaveBeenCalledWith('/api/games/python-game-1/stop', {
      method: 'POST',
    });
    expect(launcher.isRunning('python-game-1')).toBe(false);
  });

  it('should return session for running game', async () => {
    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({}),
    } as Response);

    await launcher.launch(pythonGame);

    const session = launcher.getSession('python-game-1');
    expect(session).toEqual({
      gameId: 'python-game-1',
      gameTitle: 'Test Python Game',
      startTime: expect.any(Number),
      launcher: 'python',
    });
  });

  it('should calculate statistics for multiple games', async () => {
    vi.mocked(global.fetch).mockResolvedValue({
      ok: true,
      json: async () => ({}),
    } as Response);

    await launcher.launch(pythonGame);
    await launcher.launch({ ...pythonGame, id: 'python-game-2' });

    const stats = launcher.getStatistics();
    expect(stats.gamesLaunched).toBe(2);
    expect(stats.gamesRunning).toBe(2);
    expect(stats.totalUptime).toBeGreaterThanOrEqual(0);
  });
});

describe('GameLauncherFactory', () => {
  let factory: GameLauncherFactory;

  beforeEach(() => {
    GameLauncherFactory.reset();
    factory = GameLauncherFactory.getInstance();
  });

  afterEach(() => {
    GameLauncherFactory.reset();
  });

  it('should be a singleton', () => {
    const instance1 = GameLauncherFactory.getInstance();
    const instance2 = GameLauncherFactory.getInstance();
    expect(instance1).toBe(instance2);
  });

  it('should register default launchers', () => {
    expect(factory.hasLauncher('web')).toBe(true);
    expect(factory.hasLauncher('python')).toBe(true);
  });

  it('should return supported types', () => {
    const types = factory.getSupportedTypes();
    expect(types).toContain('web');
    expect(types).toContain('python');
  });

  it('should get web launcher for web game', () => {
    const webGame: Game = {
      id: 'web-1',
      title: 'Web Game',
      description: 'Test',
      type: 'web',
      thumbnailUrl: 'test.jpg',
      config: { url: 'http://example.com' },
    };

    const launcher = factory.getLauncher(webGame);
    expect(launcher.type).toBe('web');
  });

  it('should get Python launcher for Python game', () => {
    const pythonGame: Game = {
      id: 'python-1',
      title: 'Python Game',
      description: 'Test',
      type: 'python',
      thumbnailUrl: 'test.jpg',
    };

    const launcher = factory.getLauncher(pythonGame);
    expect(launcher.type).toBe('python');
  });

  it('should throw error for unsupported game type', () => {
    const unsupportedGame: Game = {
      id: 'docker-1',
      title: 'Docker Game',
      description: 'Test',
      type: 'docker' as any,
      thumbnailUrl: 'test.jpg',
    };

    expect(() => factory.getLauncher(unsupportedGame)).toThrow(
      'No launcher registered for game type: docker'
    );
  });

  it('should allow registering custom launcher', () => {
    const customLauncher = {
      type: 'docker',
      launch: vi.fn(),
      stop: vi.fn(),
      isRunning: vi.fn(() => false),
      getSession: vi.fn(() => null),
      getStatistics: vi.fn(() => ({
        gamesLaunched: 0,
        gamesRunning: 0,
        totalUptime: 0,
        errors: 0,
      })),
    };

    factory.register('docker', customLauncher);

    expect(factory.hasLauncher('docker')).toBe(true);
    expect(factory.getSupportedTypes()).toContain('docker');
  });

  it('should warn when overwriting existing launcher', () => {
    const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const newWebLauncher = {
      type: 'web',
      launch: vi.fn(),
      stop: vi.fn(),
      isRunning: vi.fn(() => false),
      getSession: vi.fn(() => null),
      getStatistics: vi.fn(() => ({
        gamesLaunched: 0,
        gamesRunning: 0,
        totalUptime: 0,
        errors: 0,
      })),
    };

    factory.register('web', newWebLauncher);

    expect(consoleWarn).toHaveBeenCalledWith(
      'Launcher for game type "web" already registered. Overwriting.'
    );

    consoleWarn.mockRestore();
  });

  it('should return all registered launchers', () => {
    const launchers = factory.getAllLaunchers();
    expect(launchers.size).toBeGreaterThanOrEqual(2);
    expect(launchers.has('web')).toBe(true);
    expect(launchers.has('python')).toBe(true);
  });
});
