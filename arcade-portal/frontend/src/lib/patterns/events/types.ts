/**
 * Observer/Event Bus Pattern - Types
 *
 * Decoupled event handling for cross-cutting concerns.
 */

/**
 * Event callback function
 */
export type EventCallback<T = unknown> = (data: T) => void | Promise<void>;

/**
 * Event subscription handle
 */
export interface EventSubscription {
  unsubscribe: () => void;
}

/**
 * Event bus interface
 */
export interface IEventBus {
  /**
   * Subscribe to an event
   * @returns Unsubscribe function
   */
  subscribe<T>(event: string, callback: EventCallback<T>): () => void;

  /**
   * Publish an event to all subscribers
   */
  publish<T>(event: string, data: T): Promise<void>;

  /**
   * Remove all subscribers for an event
   */
  clear(event?: string): void;

  /**
   * Get subscriber count for an event
   */
  subscriberCount(event: string): number;
}

/**
 * Game lifecycle events
 */
export interface GameLaunchedEvent {
  gameId: string;
  gameTitle: string;
  gameType: 'web' | 'python';
  timestamp: number;
}

export interface GameExitedEvent {
  gameId: string;
  gameTitle: string;
  duration: number; // milliseconds
  timestamp: number;
}

export interface GameErrorEvent {
  gameId: string;
  gameTitle: string;
  error: Error;
  timestamp: number;
}

/**
 * System events
 */
export interface SystemAlertEvent {
  level: 'info' | 'warning' | 'error' | 'critical';
  message: string;
  details?: Record<string, unknown>;
  timestamp: number;
}

export interface MetricsUpdatedEvent {
  cpu: number;
  memory: number;
  disk: number;
  processCount: number;
  timestamp: number;
}

/**
 * Centralized event type registry
 */
export const EventTypes = {
  // Game lifecycle
  GAME_LAUNCHED: 'game:launched',
  GAME_EXITED: 'game:exited',
  GAME_ERROR: 'game:error',

  // System
  SYSTEM_ALERT: 'system:alert',
  METRICS_UPDATED: 'metrics:updated',

  // User actions
  USER_ACTION: 'user:action',
} as const;

export type EventType = (typeof EventTypes)[keyof typeof EventTypes];
