/**
 * Cache Strategy Tests
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { InMemoryCache } from './InMemoryCache';
import { LocalStorageCache } from './LocalStorageCache';
import { CompositeCache } from './CompositeCache';

describe('InMemoryCache', () => {
  let cache: InMemoryCache;

  beforeEach(() => {
    cache = new InMemoryCache();
  });

  it('should store and retrieve values', async () => {
    await cache.set('test-key', 'test-value');
    const value = await cache.get<string>('test-key');
    expect(value).toBe('test-value');
  });

  it('should return null for non-existent keys', async () => {
    const value = await cache.get<string>('non-existent');
    expect(value).toBeNull();
  });

  it('should expire values after TTL', async () => {
    await cache.set('test-key', 'test-value', { ttl: 0.1 }); // 100ms
    await new Promise((resolve) => setTimeout(resolve, 150));
    const value = await cache.get<string>('test-key');
    expect(value).toBeNull();
  });

  it('should remove values', async () => {
    await cache.set('test-key', 'test-value');
    await cache.remove('test-key');
    const value = await cache.get<string>('test-key');
    expect(value).toBeNull();
  });

  it('should clear all values', async () => {
    await cache.set('key1', 'value1');
    await cache.set('key2', 'value2');
    await cache.clear();
    expect(await cache.get('key1')).toBeNull();
    expect(await cache.get('key2')).toBeNull();
  });

  it('should track cache statistics', async () => {
    await cache.set('key1', 'value1');

    // Hit
    await cache.get('key1');

    // Miss
    await cache.get('key2');

    const stats = cache.getStatistics();
    expect(stats.hits).toBe(1);
    expect(stats.misses).toBe(1);
    expect(stats.hitRate).toBe(0.5);
    expect(stats.size).toBe(1);
  });

  it('should clean up expired entries', async () => {
    await cache.set('key1', 'value1', { ttl: 0.1 });
    await cache.set('key2', 'value2'); // No expiration
    await new Promise((resolve) => setTimeout(resolve, 150));

    cache.cleanup();

    const stats = cache.getStatistics();
    expect(stats.size).toBe(1);
  });
});

describe('LocalStorageCache', () => {
  let cache: LocalStorageCache;

  beforeEach(() => {
    // Mock localStorage
    const storage: Record<string, string> = {};

    // Need to properly mock Object.keys to work with LocalStorageCache.clear()
    const originalKeys = Object.keys;
    vi.spyOn(Object, 'keys').mockImplementation((obj) => {
      if (obj === global.localStorage) {
        return Object.keys(storage);
      }
      return originalKeys(obj);
    });

    global.localStorage = {
      getItem: vi.fn((key: string) => storage[key] || null),
      setItem: vi.fn((key: string, value: string) => {
        storage[key] = value;
      }),
      removeItem: vi.fn((key: string) => {
        delete storage[key];
      }),
      clear: vi.fn(() => {
        for (const key in storage) {
          delete storage[key];
        }
      }),
      key: vi.fn((index: number) => Object.keys(storage)[index] || null),
      get length() {
        return Object.keys(storage).length;
      },
    } as Storage;

    cache = new LocalStorageCache();
  });

  it('should store and retrieve values from localStorage', async () => {
    await cache.set('test-key', { data: 'test-value' });
    const value = await cache.get<{ data: string }>('test-key');
    expect(value).toEqual({ data: 'test-value' });
  });

  it('should return null for expired values', async () => {
    await cache.set('test-key', 'test-value', { ttl: 0.1 });
    await new Promise((resolve) => setTimeout(resolve, 150));
    const value = await cache.get<string>('test-key');
    expect(value).toBeNull();
  });

  it('should handle localStorage quota exceeded', async () => {
    // Mock QuotaExceededError
    const setItemSpy = vi.spyOn(localStorage, 'setItem');
    setItemSpy.mockImplementationOnce(() => {
      const error = new DOMException('Quota exceeded', 'QuotaExceededError');
      throw error;
    });

    // Should not throw
    await cache.set('test-key', 'test-value');
  });

  it('should clear all prefixed items', async () => {
    await cache.set('key1', 'value1');
    await cache.set('key2', 'value2');
    await cache.clear();
    expect(await cache.get('key1')).toBeNull();
    expect(await cache.get('key2')).toBeNull();
  });
});

describe('CompositeCache', () => {
  let primaryCache: InMemoryCache;
  let fallbackCache: LocalStorageCache;
  let compositeCache: CompositeCache;

  beforeEach(() => {
    // Mock localStorage
    const storage: Record<string, string> = {};

    // Need to properly mock Object.keys to work with LocalStorageCache.clear()
    const originalKeys = Object.keys;
    vi.spyOn(Object, 'keys').mockImplementation((obj) => {
      if (obj === global.localStorage) {
        return Object.keys(storage);
      }
      return originalKeys(obj);
    });

    global.localStorage = {
      getItem: vi.fn((key: string) => storage[key] || null),
      setItem: vi.fn((key: string, value: string) => {
        storage[key] = value;
      }),
      removeItem: vi.fn((key: string) => {
        delete storage[key];
      }),
      clear: vi.fn(() => {
        for (const key in storage) {
          delete storage[key];
        }
      }),
      key: vi.fn((index: number) => Object.keys(storage)[index] || null),
      get length() {
        return Object.keys(storage).length;
      },
    } as Storage;

    primaryCache = new InMemoryCache();
    fallbackCache = new LocalStorageCache();
    compositeCache = new CompositeCache(primaryCache, fallbackCache);
  });

  it('should check primary cache first', async () => {
    await compositeCache.set('test-key', 'test-value');
    const value = await compositeCache.get<string>('test-key');
    expect(value).toBe('test-value');

    // Verify primary cache was hit
    const stats = primaryCache.getStatistics();
    expect(stats.hits).toBe(1);
  });

  it('should fall back to secondary cache', async () => {
    // Set only in fallback
    await fallbackCache.set('test-key', 'test-value');

    // Should retrieve from fallback and populate primary
    const value = await compositeCache.get<string>('test-key');
    expect(value).toBe('test-value');

    // Verify primary cache was populated
    const primaryValue = await primaryCache.get<string>('test-key');
    expect(primaryValue).toBe('test-value');
  });

  it('should write to both caches', async () => {
    await compositeCache.set('test-key', 'test-value');

    const primaryValue = await primaryCache.get<string>('test-key');
    const fallbackValue = await fallbackCache.get<string>('test-key');

    expect(primaryValue).toBe('test-value');
    expect(fallbackValue).toBe('test-value');
  });

  it('should remove from both caches', async () => {
    await compositeCache.set('test-key', 'test-value');
    await compositeCache.remove('test-key');

    expect(await primaryCache.get('test-key')).toBeNull();
    expect(await fallbackCache.get('test-key')).toBeNull();
  });

  it('should clear both caches', async () => {
    await compositeCache.set('key1', 'value1');
    await compositeCache.set('key2', 'value2');
    await compositeCache.clear();

    expect(await primaryCache.get('key1')).toBeNull();
    expect(await fallbackCache.get('key1')).toBeNull();
  });
});
