/**
 * Game Repository
 *
 * Manages game data access with caching.
 */

import type { Game } from '$lib/stores/games.svelte';
import type { IGameRepository, RepositoryStats, ApiClient } from './types';
import type { ICacheStrategy } from '../cache';

export class GameRepository implements IGameRepository {
  private stats = {
    cacheHits: 0,
    cacheMisses: 0,
    lastRefresh: null as Date | null,
  };

  constructor(
    private apiClient: ApiClient,
    private cache: ICacheStrategy
  ) {}

  async findAll(): Promise<Game[]> {
    const cacheKey = 'games:all';
    const cached = await this.cache.get<Game[]>(cacheKey);

    if (cached) {
      this.stats.cacheHits++;
      return cached;
    }

    this.stats.cacheMisses++;
    const games = await this.apiClient.get<Game[]>('/api/v1/games');
    this.stats.lastRefresh = new Date();

    // Cache for 60 seconds
    await this.cache.set(cacheKey, games, { ttl: 60 });

    return games;
  }

  async findById(id: string): Promise<Game | null> {
    const cacheKey = `game:${id}`;
    const cached = await this.cache.get<Game>(cacheKey);

    if (cached) {
      this.stats.cacheHits++;
      return cached;
    }

    // Try to find in all games first
    const games = await this.findAll();
    const game = games.find((g) => g.id === id) || null;

    if (game) {
      this.stats.cacheMisses++;
      // Cache individual game for 60 seconds
      await this.cache.set(cacheKey, game, { ttl: 60 });
    }

    return game;
  }

  async search(query: string): Promise<Game[]> {
    const games = await this.findAll();
    const lowerQuery = query.toLowerCase();

    return games.filter(
      (game) =>
        game.title.toLowerCase().includes(lowerQuery) ||
        game.description.toLowerCase().includes(lowerQuery) ||
        game.genre.toLowerCase().includes(lowerQuery)
    );
  }

  async refresh(): Promise<void> {
    const cacheKey = 'games:all';
    await this.cache.remove(cacheKey);
    await this.findAll();
  }

  getStats(): RepositoryStats {
    const totalRequests = this.stats.cacheHits + this.stats.cacheMisses;
    return {
      cacheHitRate: totalRequests > 0 ? this.stats.cacheHits / totalRequests : 0,
      totalRequests,
      cacheHits: this.stats.cacheHits,
      cacheMisses: this.stats.cacheMisses,
      lastRefresh: this.stats.lastRefresh,
    };
  }
}
