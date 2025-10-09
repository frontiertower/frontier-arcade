/**
 * Cache Strategy Pattern
 *
 * Provides flexible caching strategies for optimal performance and persistence.
 */

export * from './types';
export * from './InMemoryCache';
export * from './LocalStorageCache';
export * from './CompositeCache';

// Factory function for creating recommended cache configuration
import { InMemoryCache } from './InMemoryCache';
import { LocalStorageCache } from './LocalStorageCache';
import { CompositeCache } from './CompositeCache';
import type { ICacheStrategy } from './types';

export function createDefaultCache(): ICacheStrategy {
  return new CompositeCache(new InMemoryCache(), new LocalStorageCache());
}
