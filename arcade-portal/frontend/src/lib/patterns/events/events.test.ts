/**
 * Event Bus Tests
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EventBus, resetEventBus } from './EventBus';
import { AnalyticsAdapter, ConsoleAnalyticsService } from './AnalyticsAdapter';
import { EventTypes } from './types';
import type { GameLaunchedEvent, GameExitedEvent, GameErrorEvent } from './types';

describe('EventBus', () => {
  let eventBus: EventBus;

  beforeEach(() => {
    eventBus = new EventBus();
  });

  it('should subscribe and publish events', async () => {
    const callback = vi.fn();
    eventBus.subscribe('test:event', callback);

    await eventBus.publish('test:event', { data: 'test' });

    expect(callback).toHaveBeenCalledWith({ data: 'test' });
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('should support multiple subscribers for same event', async () => {
    const callback1 = vi.fn();
    const callback2 = vi.fn();

    eventBus.subscribe('test:event', callback1);
    eventBus.subscribe('test:event', callback2);

    await eventBus.publish('test:event', { data: 'test' });

    expect(callback1).toHaveBeenCalledWith({ data: 'test' });
    expect(callback2).toHaveBeenCalledWith({ data: 'test' });
  });

  it('should unsubscribe from events', async () => {
    const callback = vi.fn();
    const unsubscribe = eventBus.subscribe('test:event', callback);

    await eventBus.publish('test:event', { data: 'test1' });
    expect(callback).toHaveBeenCalledTimes(1);

    unsubscribe();

    await eventBus.publish('test:event', { data: 'test2' });
    expect(callback).toHaveBeenCalledTimes(1); // Should not be called again
  });

  it('should handle async callbacks', async () => {
    const callback = vi.fn(async (data) => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      return data;
    });

    eventBus.subscribe('test:event', callback);
    await eventBus.publish('test:event', { data: 'async' });

    expect(callback).toHaveBeenCalledWith({ data: 'async' });
  });

  it('should handle errors in callbacks gracefully', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const errorCallback = vi.fn(() => {
      throw new Error('Callback error');
    });
    const successCallback = vi.fn();

    eventBus.subscribe('test:event', errorCallback);
    eventBus.subscribe('test:event', successCallback);

    await eventBus.publish('test:event', { data: 'test' });

    expect(errorCallback).toHaveBeenCalled();
    expect(successCallback).toHaveBeenCalled(); // Should still be called despite error in other callback
    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });

  it('should track event history', async () => {
    await eventBus.publish('event1', {});
    await eventBus.publish('event2', {});
    await eventBus.publish('event3', {});

    const history = eventBus.getEventHistory();
    expect(history).toHaveLength(3);
    expect(history[0].event).toBe('event1');
    expect(history[1].event).toBe('event2');
    expect(history[2].event).toBe('event3');
  });

  it('should limit event history size', async () => {
    // Publish more than maxHistorySize (100) events
    for (let i = 0; i < 110; i++) {
      await eventBus.publish(`event${i}`, {});
    }

    const history = eventBus.getEventHistory();
    expect(history.length).toBeLessThanOrEqual(100);
    // Should keep the most recent events
    expect(history[history.length - 1].event).toBe('event109');
  });

  it('should return limited event history when requested', async () => {
    await eventBus.publish('event1', {});
    await eventBus.publish('event2', {});
    await eventBus.publish('event3', {});

    const history = eventBus.getEventHistory(2);
    expect(history).toHaveLength(2);
    expect(history[0].event).toBe('event2');
    expect(history[1].event).toBe('event3');
  });

  it('should return subscriber count', () => {
    expect(eventBus.subscriberCount('test:event')).toBe(0);

    eventBus.subscribe('test:event', vi.fn());
    expect(eventBus.subscriberCount('test:event')).toBe(1);

    eventBus.subscribe('test:event', vi.fn());
    expect(eventBus.subscriberCount('test:event')).toBe(2);
  });

  it('should check if event has subscribers', () => {
    expect(eventBus.hasSubscribers('test:event')).toBe(false);

    eventBus.subscribe('test:event', vi.fn());
    expect(eventBus.hasSubscribers('test:event')).toBe(true);
  });

  it('should return list of registered events', () => {
    eventBus.subscribe('event1', vi.fn());
    eventBus.subscribe('event2', vi.fn());
    eventBus.subscribe('event3', vi.fn());

    const registeredEvents = eventBus.getRegisteredEvents();
    expect(registeredEvents).toContain('event1');
    expect(registeredEvents).toContain('event2');
    expect(registeredEvents).toContain('event3');
  });

  it('should clear specific event', () => {
    eventBus.subscribe('event1', vi.fn());
    eventBus.subscribe('event2', vi.fn());

    eventBus.clear('event1');

    expect(eventBus.hasSubscribers('event1')).toBe(false);
    expect(eventBus.hasSubscribers('event2')).toBe(true);
  });

  it('should clear all events', () => {
    eventBus.subscribe('event1', vi.fn());
    eventBus.subscribe('event2', vi.fn());

    eventBus.clear();

    expect(eventBus.hasSubscribers('event1')).toBe(false);
    expect(eventBus.hasSubscribers('event2')).toBe(false);
  });

  it('should handle publishing to event with no subscribers', async () => {
    // Should not throw error
    await expect(eventBus.publish('nonexistent', { data: 'test' })).resolves.not.toThrow();
  });

  it('should remove event from map when last subscriber unsubscribes', () => {
    const unsubscribe1 = eventBus.subscribe('test:event', vi.fn());
    const unsubscribe2 = eventBus.subscribe('test:event', vi.fn());

    expect(eventBus.subscriberCount('test:event')).toBe(2);

    unsubscribe1();
    expect(eventBus.subscriberCount('test:event')).toBe(1);

    unsubscribe2();
    expect(eventBus.subscriberCount('test:event')).toBe(0);
    expect(eventBus.getRegisteredEvents()).not.toContain('test:event');
  });
});

describe('AnalyticsAdapter', () => {
  let eventBus: EventBus;
  let analyticsService: ConsoleAnalyticsService;
  let analyticsAdapter: AnalyticsAdapter;

  beforeEach(() => {
    eventBus = new EventBus();
    analyticsService = new ConsoleAnalyticsService();
    analyticsAdapter = new AnalyticsAdapter(eventBus, analyticsService);
  });

  it('should track game launched events', async () => {
    const trackSpy = vi.spyOn(analyticsService, 'track');
    analyticsAdapter.start();

    const event: GameLaunchedEvent = {
      gameId: 'game-1',
      gameTitle: 'Test Game',
      gameType: 'web',
      timestamp: Date.now(),
    };

    await eventBus.publish(EventTypes.GAME_LAUNCHED, event);

    expect(trackSpy).toHaveBeenCalledWith({
      name: 'game_launched',
      properties: {
        game_id: 'game-1',
        game_title: 'Test Game',
        game_type: 'web',
      },
      timestamp: event.timestamp,
    });
  });

  it('should track game exited events', async () => {
    const trackSpy = vi.spyOn(analyticsService, 'track');
    analyticsAdapter.start();

    const event: GameExitedEvent = {
      gameId: 'game-1',
      gameTitle: 'Test Game',
      duration: 60000,
      timestamp: Date.now(),
    };

    await eventBus.publish(EventTypes.GAME_EXITED, event);

    expect(trackSpy).toHaveBeenCalledWith({
      name: 'game_session',
      properties: {
        game_id: 'game-1',
        game_title: 'Test Game',
        duration_ms: 60000,
        duration_seconds: 60,
      },
      timestamp: event.timestamp,
    });
  });

  it('should track game error events', async () => {
    const trackSpy = vi.spyOn(analyticsService, 'track');
    analyticsAdapter.start();

    const error = new Error('Test error');
    const event: GameErrorEvent = {
      gameId: 'game-1',
      gameTitle: 'Test Game',
      error,
      timestamp: Date.now(),
    };

    await eventBus.publish(EventTypes.GAME_ERROR, event);

    expect(trackSpy).toHaveBeenCalledWith({
      name: 'game_error',
      properties: {
        game_id: 'game-1',
        game_title: 'Test Game',
        error_message: 'Test error',
        error_name: 'Error',
      },
      timestamp: event.timestamp,
    });
  });

  it('should stop listening to events', async () => {
    const trackSpy = vi.spyOn(analyticsService, 'track');
    analyticsAdapter.start();

    const event: GameLaunchedEvent = {
      gameId: 'game-1',
      gameTitle: 'Test Game',
      gameType: 'web',
      timestamp: Date.now(),
    };

    await eventBus.publish(EventTypes.GAME_LAUNCHED, event);
    expect(trackSpy).toHaveBeenCalledTimes(1);

    analyticsAdapter.stop();

    await eventBus.publish(EventTypes.GAME_LAUNCHED, event);
    expect(trackSpy).toHaveBeenCalledTimes(1); // Should not be called again
  });

  it('should handle multiple event types', async () => {
    const trackSpy = vi.spyOn(analyticsService, 'track');
    analyticsAdapter.start();

    const launchedEvent: GameLaunchedEvent = {
      gameId: 'game-1',
      gameTitle: 'Test Game',
      gameType: 'web',
      timestamp: Date.now(),
    };

    const exitedEvent: GameExitedEvent = {
      gameId: 'game-1',
      gameTitle: 'Test Game',
      duration: 30000,
      timestamp: Date.now(),
    };

    await eventBus.publish(EventTypes.GAME_LAUNCHED, launchedEvent);
    await eventBus.publish(EventTypes.GAME_EXITED, exitedEvent);

    expect(trackSpy).toHaveBeenCalledTimes(2);
    expect(trackSpy).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'game_launched' })
    );
    expect(trackSpy).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'game_session' })
    );
  });
});

describe('ConsoleAnalyticsService', () => {
  it('should log events to console', () => {
    const consoleLog = vi.spyOn(console, 'log').mockImplementation(() => {});
    const service = new ConsoleAnalyticsService();

    service.track({
      name: 'test_event',
      properties: { foo: 'bar' },
      timestamp: Date.now(),
    });

    expect(consoleLog).toHaveBeenCalledWith('[Analytics]', 'test_event', { foo: 'bar' });

    consoleLog.mockRestore();
  });
});
