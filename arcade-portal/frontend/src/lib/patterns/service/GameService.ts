/**
 * Game Service
 *
 * Business logic for game management with dependency injection.
 */

import type { Game } from '$lib/stores/games.svelte';
import type { IGameService, INotificationService, ServiceStatistics } from './types';
import type { IGameRepository } from '../repository';
import type { IEventBus } from '../events';
import type { IGameLauncherFactory } from '../factory';
import { EventTypes } from '../events';

export class GameService implements IGameService {
  private stats = {
    gamesLoaded: 0,
    gamesLaunched: 0,
    errors: 0,
  };
  private gameLaunchTimes = new Map<string, number>();

  constructor(
    private repository: IGameRepository,
    private notificationService: INotificationService,
    private launcherFactory: IGameLauncherFactory,
    private eventBus?: IEventBus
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
    const launchTime = Date.now();

    try {
      const game = await this.repository.findById(gameId);
      if (!game) {
        throw new Error(`Game not found: ${gameId}`);
      }

      // Use factory to get appropriate launcher for game type
      const launcher = this.launcherFactory.getLauncher(game);

      // Launch game with standard options
      await launcher.launch(game, {
        enableFullscreen: true,
        enableSound: true,
      });

      // Track launch time for session duration
      this.gameLaunchTimes.set(gameId, launchTime);

      this.stats.gamesLaunched++;
      this.notificationService.success(`${game.title} launched successfully`);

      // Publish game launched event
      if (this.eventBus) {
        await this.eventBus.publish(EventTypes.GAME_LAUNCHED, {
          gameId: game.id,
          gameTitle: game.title,
          gameType: game.type,
          timestamp: launchTime,
        });
      }
    } catch (error) {
      this.stats.errors++;
      const message = error instanceof Error ? error.message : 'Failed to launch game';
      this.notificationService.error(message);

      // Publish error event
      if (this.eventBus && error instanceof Error) {
        const game = await this.repository.findById(gameId);
        if (game) {
          await this.eventBus.publish(EventTypes.GAME_ERROR, {
            gameId: game.id,
            gameTitle: game.title,
            error,
            timestamp: Date.now(),
          });
        }
      }

      throw error;
    }
  }

  async stopGame(gameId: string): Promise<void> {
    try {
      // Get game to determine launcher type
      const game = await this.repository.findById(gameId);
      if (!game) {
        throw new Error(`Game not found: ${gameId}`);
      }

      // Use factory to get appropriate launcher
      const launcher = this.launcherFactory.getLauncher(game);

      // Stop game using launcher
      await launcher.stop(gameId);

      this.notificationService.info('Game stopped');

      // Publish game exited event
      await this.publishGameExitedEvent(gameId);
    } catch (error) {
      this.stats.errors++;
      const message = error instanceof Error ? error.message : 'Failed to stop game';
      this.notificationService.error(message);
      throw error;
    }
  }

  private async publishGameExitedEvent(gameId: string): Promise<void> {
    if (!this.eventBus) return;

    // Calculate session duration
    const launchTime = this.gameLaunchTimes.get(gameId);
    const duration = launchTime ? Date.now() - launchTime : 0;
    this.gameLaunchTimes.delete(gameId);

    // Get game details
    const game = await this.repository.findById(gameId);
    if (game) {
      await this.eventBus.publish(EventTypes.GAME_EXITED, {
        gameId: game.id,
        gameTitle: game.title,
        duration,
        timestamp: Date.now(),
      });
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
