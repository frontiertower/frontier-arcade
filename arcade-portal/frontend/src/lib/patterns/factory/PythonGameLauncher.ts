/**
 * Python Game Launcher
 *
 * Launcher for Python-based games via backend API.
 */

import type { Game } from '$lib/stores/games.svelte';
import type {
  IGameLauncher,
  LaunchOptions,
  GameSession,
  LauncherStatistics,
} from './types';

export class PythonGameLauncher implements IGameLauncher {
  readonly type = 'python';
  private apiBaseUrl: string;
  private runningSessions = new Map<string, GameSession>();
  private stats = {
    gamesLaunched: 0,
    errors: 0,
  };

  constructor(apiBaseUrl: string = '') {
    this.apiBaseUrl = apiBaseUrl;
  }

  async launch(game: Game, options?: LaunchOptions): Promise<void> {
    if (game.type !== 'python') {
      throw new Error(`PythonGameLauncher cannot launch game of type: ${game.type}`);
    }

    try {
      const response = await fetch(`${this.apiBaseUrl}/api/launch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ game_id: game.id }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Failed to launch game' }));
        throw new Error(error.detail || 'Failed to launch game');
      }

      // Track session
      this.runningSessions.set(game.id, {
        gameId: game.id,
        gameTitle: game.title,
        startTime: Date.now(),
        launcher: this.type,
      });

      this.stats.gamesLaunched++;

      // Call onExit callback if game stops (via polling or SSE)
      if (options?.onExit) {
        this.setupExitCallback(game.id, options.onExit);
      }
    } catch (error) {
      this.stats.errors++;
      throw error;
    }
  }

  async stop(gameId: string): Promise<void> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/api/games/${gameId}/stop`, {
        method: 'POST',
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Failed to stop game' }));
        throw new Error(error.detail || 'Failed to stop game');
      }

      // Remove from running sessions
      this.runningSessions.delete(gameId);
    } catch (error) {
      this.stats.errors++;
      throw error;
    }
  }

  isRunning(gameId: string): boolean {
    return this.runningSessions.has(gameId);
  }

  getSession(gameId: string): GameSession | null {
    return this.runningSessions.get(gameId) || null;
  }

  getStatistics(): LauncherStatistics {
    let totalUptime = 0;
    const now = Date.now();

    for (const session of this.runningSessions.values()) {
      totalUptime += now - session.startTime;
    }

    return {
      gamesLaunched: this.stats.gamesLaunched,
      gamesRunning: this.runningSessions.size,
      totalUptime,
      errors: this.stats.errors,
    };
  }

  /**
   * Setup callback to detect when Python game exits
   * This is a simplified version - in production, you'd use SSE or polling
   */
  private setupExitCallback(gameId: string, onExit: () => void): void {
    // Poll health endpoint to detect game exit
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`${this.apiBaseUrl}/api/health`);
        if (response.ok) {
          const health = await response.json();
          const runningGames = health.running_games || [];
          const isStillRunning = runningGames.some((g: any) => g.id === gameId);

          if (!isStillRunning && this.runningSessions.has(gameId)) {
            // Game has exited
            this.runningSessions.delete(gameId);
            clearInterval(pollInterval);
            onExit();
          }
        }
      } catch (error) {
        // If health check fails, assume game may have stopped
        console.error('Failed to check game status:', error);
      }
    }, 2000); // Poll every 2 seconds

    // Clean up interval after 1 hour max
    setTimeout(() => {
      clearInterval(pollInterval);
      this.runningSessions.delete(gameId);
    }, 60 * 60 * 1000);
  }
}
