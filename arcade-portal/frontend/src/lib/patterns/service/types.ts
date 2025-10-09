/**
 * Service Layer - Types
 *
 * Business logic layer with dependency injection.
 */

import type { Game } from '$lib/stores/games.svelte';
import type { IGameRepository, IHealthRepository, HealthStatus } from '../repository';

export interface IGameService {
  /**
   * Get all available games
   */
  getAllGames(): Promise<Game[]>;

  /**
   * Get game by ID
   */
  getGameById(id: string): Promise<Game | null>;

  /**
   * Search games
   */
  searchGames(query: string): Promise<Game[]>;

  /**
   * Launch a game
   */
  launchGame(gameId: string): Promise<void>;

  /**
   * Stop a running game
   */
  stopGame(gameId: string): Promise<void>;

  /**
   * Get service statistics
   */
  getStatistics(): ServiceStatistics;
}

export interface IHealthService {
  /**
   * Get current system health
   */
  getSystemHealth(): Promise<HealthStatus>;

  /**
   * Check if system is healthy
   */
  isSystemHealthy(): Promise<boolean>;

  /**
   * Get cached health if available
   */
  getCachedHealth(): HealthStatus | null;
}

export interface INotificationService {
  /**
   * Show success notification
   */
  success(message: string): void;

  /**
   * Show error notification
   */
  error(message: string): void;

  /**
   * Show warning notification
   */
  warning(message: string): void;

  /**
   * Show info notification
   */
  info(message: string): void;
}

export interface ServiceStatistics {
  gamesLoaded: number;
  gamesLaunched: number;
  errors: number;
  cacheHitRate: number;
}

export interface ServiceDependencies {
  gameRepository: IGameRepository;
  healthRepository: IHealthRepository;
  notificationService: INotificationService;
}
