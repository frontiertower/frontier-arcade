/**
 * Composite Cache Strategy
 *
 * Multi-level caching: tries in-memory first, then localStorage.
 * Provides the best of both worlds: speed + persistence.
 */

import type { ICacheStrategy, CacheOptions } from './types';

export class CompositeCache implements ICacheStrategy {
  constructor(
    private primary: ICacheStrategy,
    private fallback: ICacheStrategy
  ) {}

  async get<T>(key: string): Promise<T | null> {
    // Try primary cache first (fast)
    let value = await this.primary.get<T>(key);
    if (value !== null) {
      return value;
    }

    // Try fallback cache (slower but persistent)
    value = await this.fallback.get<T>(key);
    if (value !== null) {
      // Populate primary cache for future hits
      await this.primary.set(key, value);
      return value;
    }

    return null;
  }

  async set<T>(key: string, value: T, options?: CacheOptions): Promise<void> {
    // Write to both caches
    await Promise.all([
      this.primary.set(key, value, options),
      this.fallback.set(key, value, options),
    ]);
  }

  async remove(key: string): Promise<void> {
    // Remove from both caches
    await Promise.all([this.primary.remove(key), this.fallback.remove(key)]);
  }

  async clear(): Promise<void> {
    // Clear both caches
    await Promise.all([this.primary.clear(), this.fallback.clear()]);
  }

  async has(key: string): Promise<boolean> {
    const primaryHas = await this.primary.has(key);
    if (primaryHas) return true;

    return await this.fallback.has(key);
  }
}
