/**
 * Analytics Adapter
 *
 * Listens to event bus and forwards to analytics service.
 */

import type { IEventBus, GameLaunchedEvent, GameExitedEvent, GameErrorEvent } from './types';
import { EventTypes } from './types';

export interface AnalyticsEvent {
  name: string;
  properties: Record<string, unknown>;
  timestamp: number;
}

export interface IAnalyticsService {
  track(event: AnalyticsEvent): void;
}

/**
 * Console Analytics Service (for development)
 */
export class ConsoleAnalyticsService implements IAnalyticsService {
  track(event: AnalyticsEvent): void {
    console.log('[Analytics]', event.name, event.properties);
  }
}

/**
 * Analytics Adapter
 *
 * Bridges event bus to analytics service.
 */
export class AnalyticsAdapter {
  private unsubscribers: Array<() => void> = [];

  constructor(
    private eventBus: IEventBus,
    private analyticsService: IAnalyticsService
  ) {}

  /**
   * Start listening to events
   */
  start(): void {
    // Game lifecycle events
    this.unsubscribers.push(
      this.eventBus.subscribe<GameLaunchedEvent>(EventTypes.GAME_LAUNCHED, (data) => {
        this.analyticsService.track({
          name: 'game_launched',
          properties: {
            game_id: data.gameId,
            game_title: data.gameTitle,
            game_type: data.gameType,
          },
          timestamp: data.timestamp,
        });
      })
    );

    this.unsubscribers.push(
      this.eventBus.subscribe<GameExitedEvent>(EventTypes.GAME_EXITED, (data) => {
        this.analyticsService.track({
          name: 'game_session',
          properties: {
            game_id: data.gameId,
            game_title: data.gameTitle,
            duration_ms: data.duration,
            duration_seconds: Math.round(data.duration / 1000),
          },
          timestamp: data.timestamp,
        });
      })
    );

    this.unsubscribers.push(
      this.eventBus.subscribe<GameErrorEvent>(EventTypes.GAME_ERROR, (data) => {
        this.analyticsService.track({
          name: 'game_error',
          properties: {
            game_id: data.gameId,
            game_title: data.gameTitle,
            error_message: data.error.message,
            error_name: data.error.name,
          },
          timestamp: data.timestamp,
        });
      })
    );
  }

  /**
   * Stop listening to events
   */
  stop(): void {
    this.unsubscribers.forEach((unsubscribe) => unsubscribe());
    this.unsubscribers = [];
  }
}
