/**
 * Game Service
 *
 * Business logic for game management with dependency injection.
 */

import type { Game } from '$lib/stores/games.svelte';
import type { IGameService, INotificationService, ServiceStatistics } from './types';
import type { IGameRepository } from '../repository';
import { WebGameManager } from '$lib/game-integration';

export class GameService implements IGameService {
  private stats = {
    gamesLoaded: 0,
    gamesLaunched: 0,
    errors: 0,
  };

  constructor(
    private repository: IGameRepository,
    private notificationService: INotificationService,
    private webGameManager: WebGameManager
  ) {}

  async getAllGames(): Promise<Game[]> {
    try {
      const games = await this.repository.findAll();
      this.stats.gamesLoaded = games.length;
      return games;
    } catch (error) {
      this.stats.errors++;
      this.notificationService.error('Failed to load games');
      throw error;
    }
  }

  async getGameById(id: string): Promise<Game | null> {
    try {
      return await this.repository.findById(id);
    } catch (error) {
      this.stats.errors++;
      this.notificationService.error(`Failed to load game: ${id}`);
      throw error;
    }
  }

  async searchGames(query: string): Promise<Game[]> {
    try {
      return await this.repository.search(query);
    } catch (error) {
      this.stats.errors++;
      this.notificationService.error('Search failed');
      throw error;
    }
  }

  async launchGame(gameId: string): Promise<void> {
    try {
      const game = await this.repository.findById(gameId);
      if (!game) {
        throw new Error(`Game not found: ${gameId}`);
      }

      // Launch based on game type
      if (game.type === 'web' && game.config?.url) {
        await this.webGameManager.launchWebGame(game.id, game.title, game.config, {
          enableFullscreen: true,
          enableSound: true,
        });
      } else {
        // Python games are launched via backend
        const response = await fetch('/api/launch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ game_id: gameId }),
        });

        if (!response.ok) {
          throw new Error('Failed to launch game');
        }
      }

      this.stats.gamesLaunched++;
      this.notificationService.success(`${game.title} launched successfully`);
    } catch (error) {
      this.stats.errors++;
      const message = error instanceof Error ? error.message : 'Failed to launch game';
      this.notificationService.error(message);
      throw error;
    }
  }

  async stopGame(gameId: string): Promise<void> {
    try {
      // Check if it's a web game currently running
      const currentSession = this.webGameManager.getCurrentSession();
      if (currentSession?.gameId === gameId) {
        await this.webGameManager.stopCurrentGame();
        this.notificationService.info('Game stopped');
        return;
      }

      // Python games are stopped via backend
      const response = await fetch(`/api/games/${gameId}/stop`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to stop game');
      }

      this.notificationService.info('Game stopped');
    } catch (error) {
      this.stats.errors++;
      const message = error instanceof Error ? error.message : 'Failed to stop game';
      this.notificationService.error(message);
      throw error;
    }
  }

  getStatistics(): ServiceStatistics {
    const repoStats = this.repository.getStats();
    return {
      gamesLoaded: this.stats.gamesLoaded,
      gamesLaunched: this.stats.gamesLaunched,
      errors: this.stats.errors,
      cacheHitRate: repoStats.cacheHitRate,
    };
  }
}
