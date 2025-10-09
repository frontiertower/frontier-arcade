/**
 * Service Container
 *
 * Dependency Injection container for managing service lifecycle.
 */

import { createDefaultCache } from '../cache';
import { ApiClient, GameRepository, HealthRepository } from '../repository';
import { GameService } from './GameService';
import { HealthService } from './HealthService';
import { NotificationService } from './NotificationService';
import { EventBus } from '../events';
import { GameLauncherFactory } from '../factory';

import type { IGameService, IHealthService, INotificationService } from './types';
import type { IGameRepository, IHealthRepository } from '../repository';
import type { ICacheStrategy } from '../cache';
import type { IEventBus } from '../events';
import type { IGameLauncherFactory } from '../factory';

/**
 * Service Container - Singleton
 *
 * Provides centralized dependency injection and service management.
 */
export class ServiceContainer {
  private static instance: ServiceContainer | null = null;

  // Infrastructure
  private _cache: ICacheStrategy | null = null;
  private _apiClient: ApiClient | null = null;
  private _eventBus: IEventBus | null = null;
  private _launcherFactory: IGameLauncherFactory | null = null;

  // Repositories
  private _gameRepository: IGameRepository | null = null;
  private _healthRepository: IHealthRepository | null = null;

  // Services
  private _gameService: IGameService | null = null;
  private _healthService: IHealthService | null = null;
  private _notificationService: INotificationService | null = null;

  private constructor() {}

  static getInstance(): ServiceContainer {
    if (!ServiceContainer.instance) {
      ServiceContainer.instance = new ServiceContainer();
    }
    return ServiceContainer.instance;
  }

  // Infrastructure

  get cache(): ICacheStrategy {
    if (!this._cache) {
      this._cache = createDefaultCache();
    }
    return this._cache;
  }

  get apiClient(): ApiClient {
    if (!this._apiClient) {
      this._apiClient = new ApiClient();
    }
    return this._apiClient;
  }

  get eventBus(): IEventBus {
    if (!this._eventBus) {
      this._eventBus = new EventBus();
    }
    return this._eventBus;
  }

  get launcherFactory(): IGameLauncherFactory {
    if (!this._launcherFactory) {
      this._launcherFactory = GameLauncherFactory.getInstance();
    }
    return this._launcherFactory;
  }

  // Repositories

  get gameRepository(): IGameRepository {
    if (!this._gameRepository) {
      this._gameRepository = new GameRepository(this.apiClient, this.cache);
    }
    return this._gameRepository;
  }

  get healthRepository(): IHealthRepository {
    if (!this._healthRepository) {
      this._healthRepository = new HealthRepository(this.apiClient, this.cache);
    }
    return this._healthRepository;
  }

  // Services

  get notificationService(): INotificationService {
    if (!this._notificationService) {
      this._notificationService = new NotificationService();
    }
    return this._notificationService;
  }

  get gameService(): IGameService {
    if (!this._gameService) {
      this._gameService = new GameService(
        this.gameRepository,
        this.notificationService,
        this.launcherFactory,
        this.eventBus
      );
    }
    return this._gameService;
  }

  get healthService(): IHealthService {
    if (!this._healthService) {
      this._healthService = new HealthService(this.healthRepository, this.notificationService);
    }
    return this._healthService;
  }

  /**
   * Reset the container (useful for testing)
   */
  static reset(): void {
    ServiceContainer.instance = null;
  }
}

// Export singleton instance getter
export const getServiceContainer = () => ServiceContainer.getInstance();
