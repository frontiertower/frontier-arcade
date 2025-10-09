/**
 * Web Game Launcher
 *
 * Adapter that wraps WebGameManager to conform to IGameLauncher interface.
 */

import type { Game } from '$lib/stores/games.svelte';
import type {
  IGameLauncher,
  LaunchOptions,
  GameSession,
  LauncherStatistics,
} from './types';
import { WebGameManager } from '$lib/game-integration';

export class WebGameLauncher implements IGameLauncher {
  readonly type = 'web';
  private webGameManager: WebGameManager;
  private stats = {
    gamesLaunched: 0,
    errors: 0,
  };

  constructor(webGameManager?: WebGameManager) {
    this.webGameManager = webGameManager || WebGameManager.getInstance();
  }

  async launch(game: Game, options?: LaunchOptions): Promise<void> {
    if (game.type !== 'web' || !game.config?.url) {
      throw new Error(`WebGameLauncher cannot launch game of type: ${game.type}`);
    }

    try {
      await this.webGameManager.launchWebGame(
        game.id,
        game.title,
        game.config,
        {
          enableFullscreen: options?.enableFullscreen ?? true,
          enableSound: options?.enableSound ?? true,
          features: options?.features,
          onExit: options?.onExit,
        }
      );

      this.stats.gamesLaunched++;
    } catch (error) {
      this.stats.errors++;
      throw error;
    }
  }

  async stop(gameId: string): Promise<void> {
    const currentSession = this.webGameManager.getCurrentSession();
    if (currentSession?.gameId === gameId) {
      await this.webGameManager.stopCurrentGame();
    }
    // If game is not running, this is a no-op (graceful)
  }

  isRunning(gameId: string): boolean {
    const currentSession = this.webGameManager.getCurrentSession();
    return currentSession?.gameId === gameId;
  }

  getSession(gameId: string): GameSession | null {
    const session = this.webGameManager.getCurrentSession();
    if (session?.gameId === gameId) {
      return {
        gameId: session.gameId,
        gameTitle: session.gameTitle,
        startTime: session.startTime,
        launcher: this.type,
      };
    }
    return null;
  }

  getStatistics(): LauncherStatistics {
    const currentSession = this.webGameManager.getCurrentSession();
    const totalUptime = currentSession
      ? Date.now() - currentSession.startTime
      : 0;

    return {
      gamesLaunched: this.stats.gamesLaunched,
      gamesRunning: currentSession ? 1 : 0,
      totalUptime,
      errors: this.stats.errors,
    };
  }
}
