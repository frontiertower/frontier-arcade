/**
 * Cache Strategy Pattern - Types
 *
 * Provides abstraction for different caching strategies (in-memory, localStorage, composite).
 */

export interface CacheOptions {
  /** Time-to-live in seconds */
  ttl?: number;
  /** Custom key prefix */
  prefix?: string;
}

export interface CacheEntry<T> {
  value: T;
  expiresAt: number | null;
}

export interface ICacheStrategy {
  /**
   * Get value from cache
   * @returns The cached value or null if not found/expired
   */
  get<T>(key: string): Promise<T | null>;

  /**
   * Set value in cache
   */
  set<T>(key: string, value: T, options?: CacheOptions): Promise<void>;

  /**
   * Remove value from cache
   */
  remove(key: string): Promise<void>;

  /**
   * Clear all cached values
   */
  clear(): Promise<void>;

  /**
   * Check if key exists and is not expired
   */
  has(key: string): Promise<boolean>;
}

export interface CacheStatistics {
  hits: number;
  misses: number;
  size: number;
  hitRate: number;
}
