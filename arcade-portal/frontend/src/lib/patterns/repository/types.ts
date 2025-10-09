/**
 * Repository Pattern - Types
 *
 * Abstracts data access layer from business logic.
 */

import type { Game } from '$lib/stores/games.svelte';
import type { ICacheStrategy } from '../cache';

export interface IGameRepository {
  /**
   * Find all games
   */
  findAll(): Promise<Game[]>;

  /**
   * Find game by ID
   */
  findById(id: string): Promise<Game | null>;

  /**
   * Search games by query
   */
  search(query: string): Promise<Game[]>;

  /**
   * Refresh cached data
   */
  refresh(): Promise<void>;

  /**
   * Get repository statistics
   */
  getStats(): RepositoryStats;
}

export interface IHealthRepository {
  /**
   * Get current health status
   */
  getHealth(): Promise<HealthStatus>;

  /**
   * Get cached health status (if available)
   */
  getCachedHealth(): HealthStatus | null;
}

export interface RepositoryStats {
  cacheHitRate: number;
  totalRequests: number;
  cacheHits: number;
  cacheMisses: number;
  lastRefresh: Date | null;
}

export interface HealthStatus {
  status: 'ok' | 'error';
  cached_at: string | null;
  running_games: Record<string, unknown>;
  system: {
    cpu_percent: number;
    memory_percent: number;
    disk_percent: number;
    process_count: number;
    timestamp: string;
  };
}

export interface ApiClient {
  get<T>(url: string): Promise<T>;
  post<T>(url: string, data: unknown): Promise<T>;
  delete<T>(url: string): Promise<T>;
}
