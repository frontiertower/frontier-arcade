/**
 * LocalStorage Cache Strategy
 *
 * Persistent cache using browser localStorage.
 * Survives page refreshes but has size limitations (~5-10MB).
 */

import type { ICacheStrategy, CacheEntry, CacheOptions } from './types';

export class LocalStorageCache implements ICacheStrategy {
  private prefix: string;

  constructor(prefix = 'arcade_cache_') {
    this.prefix = prefix;
  }

  async get<T>(key: string): Promise<T | null> {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }

    try {
      const item = window.localStorage.getItem(this.prefix + key);
      if (!item) return null;

      const entry: CacheEntry<T> = JSON.parse(item);

      // Check expiration
      if (entry.expiresAt && Date.now() > entry.expiresAt) {
        await this.remove(key);
        return null;
      }

      return entry.value;
    } catch (error) {
      console.warn(`LocalStorageCache: Failed to get ${key}`, error);
      return null;
    }
  }

  async set<T>(key: string, value: T, options?: CacheOptions): Promise<void> {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }

    try {
      const expiresAt = options?.ttl ? Date.now() + options.ttl * 1000 : null;

      const entry: CacheEntry<T> = {
        value,
        expiresAt,
      };

      window.localStorage.setItem(this.prefix + key, JSON.stringify(entry));
    } catch (error) {
      // Handle QuotaExceededError
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        console.warn('LocalStorageCache: Storage quota exceeded, clearing old entries');
        await this.cleanup();
        // Retry once after cleanup
        try {
          const expiresAt = options?.ttl ? Date.now() + options.ttl * 1000 : null;
          const entry: CacheEntry<T> = { value, expiresAt };
          window.localStorage.setItem(this.prefix + key, JSON.stringify(entry));
        } catch {
          console.error('LocalStorageCache: Failed to set after cleanup');
        }
      } else {
        console.warn(`LocalStorageCache: Failed to set ${key}`, error);
      }
    }
  }

  async remove(key: string): Promise<void> {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }

    window.localStorage.removeItem(this.prefix + key);
  }

  async clear(): Promise<void> {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }

    const keys = Object.keys(window.localStorage);
    for (const key of keys) {
      if (key.startsWith(this.prefix)) {
        window.localStorage.removeItem(key);
      }
    }
  }

  async has(key: string): Promise<boolean> {
    const value = await this.get(key);
    return value !== null;
  }

  /**
   * Remove expired entries from localStorage
   */
  private async cleanup(): Promise<void> {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }

    const now = Date.now();
    const keys = Object.keys(window.localStorage);

    for (const fullKey of keys) {
      if (!fullKey.startsWith(this.prefix)) continue;

      try {
        const item = window.localStorage.getItem(fullKey);
        if (!item) continue;

        const entry: CacheEntry<unknown> = JSON.parse(item);
        if (entry.expiresAt && now > entry.expiresAt) {
          window.localStorage.removeItem(fullKey);
        }
      } catch {
        // If we can't parse it, remove it
        window.localStorage.removeItem(fullKey);
      }
    }
  }
}
