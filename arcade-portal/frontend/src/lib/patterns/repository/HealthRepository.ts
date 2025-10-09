/**
 * Health Repository
 *
 * Manages system health data with caching.
 */

import type { IHealthRepository, HealthStatus, ApiClient } from './types';
import type { ICacheStrategy } from '../cache';

export class HealthRepository implements IHealthRepository {
  private cachedHealth: HealthStatus | null = null;

  constructor(
    private apiClient: ApiClient,
    private cache: ICacheStrategy
  ) {}

  async getHealth(): Promise<HealthStatus> {
    const cacheKey = 'health:status';
    const cached = await this.cache.get<HealthStatus>(cacheKey);

    if (cached) {
      this.cachedHealth = cached;
      return cached;
    }

    const health = await this.apiClient.get<HealthStatus>('/api/v1/health');
    this.cachedHealth = health;

    // Cache for 5 seconds (health changes frequently)
    await this.cache.set(cacheKey, health, { ttl: 5 });

    return health;
  }

  getCachedHealth(): HealthStatus | null {
    return this.cachedHealth;
  }
}
