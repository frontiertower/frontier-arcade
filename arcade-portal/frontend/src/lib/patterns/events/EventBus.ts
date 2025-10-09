/**
 * Event Bus Implementation
 *
 * Publisher-Subscriber pattern for decoupled event handling.
 */

import type { IEventBus, EventCallback } from './types';

export class EventBus implements IEventBus {
  private subscribers = new Map<string, Set<EventCallback>>();
  private eventHistory: Array<{ event: string; timestamp: number }> = [];
  private maxHistorySize = 100;

  subscribe<T>(event: string, callback: EventCallback<T>): () => void {
    if (!this.subscribers.has(event)) {
      this.subscribers.set(event, new Set());
    }

    this.subscribers.get(event)!.add(callback as EventCallback);

    // Return unsubscribe function
    return () => {
      const callbacks = this.subscribers.get(event);
      if (callbacks) {
        callbacks.delete(callback as EventCallback);
        if (callbacks.size === 0) {
          this.subscribers.delete(event);
        }
      }
    };
  }

  async publish<T>(event: string, data: T): Promise<void> {
    const callbacks = this.subscribers.get(event);

    // Track event in history
    this.eventHistory.push({ event, timestamp: Date.now() });
    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory.shift();
    }

    if (!callbacks || callbacks.size === 0) {
      return;
    }

    // Execute all callbacks (async support)
    const promises = Array.from(callbacks).map(async (callback) => {
      try {
        await callback(data);
      } catch (error) {
        console.error(`EventBus: Error in subscriber for "${event}"`, error);
      }
    });

    await Promise.all(promises);
  }

  clear(event?: string): void {
    if (event) {
      this.subscribers.delete(event);
    } else {
      this.subscribers.clear();
    }
  }

  subscriberCount(event: string): number {
    return this.subscribers.get(event)?.size ?? 0;
  }

  /**
   * Get list of all registered events
   */
  getRegisteredEvents(): string[] {
    return Array.from(this.subscribers.keys());
  }

  /**
   * Get recent event history
   */
  getEventHistory(limit?: number): Array<{ event: string; timestamp: number }> {
    const history = [...this.eventHistory];
    return limit ? history.slice(-limit) : history;
  }

  /**
   * Check if an event has subscribers
   */
  hasSubscribers(event: string): boolean {
    return this.subscriberCount(event) > 0;
  }
}

/**
 * Singleton instance
 */
let eventBusInstance: EventBus | null = null;

export function getEventBus(): EventBus {
  if (!eventBusInstance) {
    eventBusInstance = new EventBus();
  }
  return eventBusInstance;
}

/**
 * Reset singleton (for testing)
 */
export function resetEventBus(): void {
  eventBusInstance = null;
}
