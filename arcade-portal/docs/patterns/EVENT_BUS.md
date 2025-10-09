# Observer/Event Bus Pattern

> **Status**: ✅ Implemented
> **Test Coverage**: 36 tests (21 EventBus + 15 GameService integration)

The Observer/Event Bus pattern provides decoupled event handling for cross-cutting concerns like analytics, logging, and feature communication.

## Architecture

```
┌─────────────┐
│ GameService │──────┐
└─────────────┘      │
                     │ publishes
┌─────────────┐      │
│ EventBus    │◄─────┤
│ (Singleton) │      │
└─────────────┘      │
      │              │
      │ notifies     │
      ▼              │
┌──────────────────┐ │
│ AnalyticsAdapter │ │
│ (Subscriber)     │─┘
└──────────────────┘
```

## Components

### EventBus

Central hub for publishing and subscribing to events.

**Location**: `src/lib/patterns/events/EventBus.ts`

**Features**:
- Type-safe event publishing and subscription
- Async callback support
- Event history tracking (last 100 events)
- Error handling for subscribers
- Unsubscribe functionality
- Subscriber count tracking

**Usage**:
```typescript
import { EventBus, getEventBus } from '$lib/patterns/events';

// Get singleton instance
const eventBus = getEventBus();

// Subscribe to events
const unsubscribe = eventBus.subscribe<GameLaunchedEvent>(
  EventTypes.GAME_LAUNCHED,
  async (data) => {
    console.log(`Game ${data.gameTitle} launched!`);
  }
);

// Publish events
await eventBus.publish(EventTypes.GAME_LAUNCHED, {
  gameId: 'game-1',
  gameTitle: 'Test Game',
  gameType: 'web',
  timestamp: Date.now(),
});

// Unsubscribe when done
unsubscribe();
```

### Event Types

Pre-defined event types for game lifecycle and system events.

**Location**: `src/lib/patterns/events/types.ts`

**Game Lifecycle Events**:
- `GAME_LAUNCHED` - When a game starts
- `GAME_EXITED` - When a game stops (includes session duration)
- `GAME_ERROR` - When a game encounters an error

**System Events**:
- `SYSTEM_ALERT` - System-wide alerts
- `METRICS_UPDATED` - Performance metrics updates
- `USER_ACTION` - User interactions

**Event Interfaces**:
```typescript
interface GameLaunchedEvent {
  gameId: string;
  gameTitle: string;
  gameType: 'web' | 'python';
  timestamp: number;
}

interface GameExitedEvent {
  gameId: string;
  gameTitle: string;
  duration: number; // milliseconds
  timestamp: number;
}

interface GameErrorEvent {
  gameId: string;
  gameTitle: string;
  error: Error;
  timestamp: number;
}
```

### AnalyticsAdapter

Bridges EventBus to analytics services.

**Location**: `src/lib/patterns/events/AnalyticsAdapter.ts`

**Features**:
- Listens to game lifecycle events
- Transforms events to analytics format
- Supports any analytics service implementing `IAnalyticsService`
- Start/stop listening functionality

**Usage**:
```typescript
import { AnalyticsAdapter, ConsoleAnalyticsService } from '$lib/patterns/events';
import { getEventBus } from '$lib/patterns/events';

const eventBus = getEventBus();
const analyticsService = new ConsoleAnalyticsService();
const adapter = new AnalyticsAdapter(eventBus, analyticsService);

// Start listening
adapter.start();

// When done
adapter.stop();
```

**Custom Analytics Service**:
```typescript
class GoogleAnalyticsService implements IAnalyticsService {
  track(event: AnalyticsEvent): void {
    gtag('event', event.name, event.properties);
  }
}

const adapter = new AnalyticsAdapter(
  eventBus,
  new GoogleAnalyticsService()
);
```

## Integration with Services

### GameService Integration

GameService publishes events for:
- Game launches (successful)
- Game exits (with session duration)
- Game errors (launch/stop failures)

**Implementation** (`GameService.ts:61-178`):

```typescript
export class GameService implements IGameService {
  private gameLaunchTimes = new Map<string, number>();

  constructor(
    private repository: IGameRepository,
    private notificationService: INotificationService,
    private webGameManager: WebGameManager,
    private eventBus?: IEventBus  // Optional dependency
  ) {}

  async launchGame(gameId: string): Promise<void> {
    const launchTime = Date.now();

    try {
      const game = await this.repository.findById(gameId);
      // ... launch logic ...

      // Track launch time
      this.gameLaunchTimes.set(gameId, launchTime);

      // Publish success event
      if (this.eventBus) {
        await this.eventBus.publish(EventTypes.GAME_LAUNCHED, {
          gameId: game.id,
          gameTitle: game.title,
          gameType: game.type,
          timestamp: launchTime,
        });
      }
    } catch (error) {
      // Publish error event
      if (this.eventBus && error instanceof Error) {
        const game = await this.repository.findById(gameId);
        if (game) {
          await this.eventBus.publish(EventTypes.GAME_ERROR, {
            gameId: game.id,
            gameTitle: game.title,
            error,
            timestamp: Date.now(),
          });
        }
      }
      throw error;
    }
  }

  async stopGame(gameId: string): Promise<void> {
    // ... stop logic ...
    await this.publishGameExitedEvent(gameId);
  }

  private async publishGameExitedEvent(gameId: string): Promise<void> {
    if (!this.eventBus) return;

    // Calculate session duration
    const launchTime = this.gameLaunchTimes.get(gameId);
    const duration = launchTime ? Date.now() - launchTime : 0;
    this.gameLaunchTimes.delete(gameId);

    const game = await this.repository.findById(gameId);
    if (game) {
      await this.eventBus.publish(EventTypes.GAME_EXITED, {
        gameId: game.id,
        gameTitle: game.title,
        duration,
        timestamp: Date.now(),
      });
    }
  }
}
```

### ServiceContainer Integration

EventBus is managed by the ServiceContainer for dependency injection.

**Implementation** (`ServiceContainer.ts:70-75, 102-112`):

```typescript
export class ServiceContainer {
  private _eventBus: IEventBus | null = null;

  get eventBus(): IEventBus {
    if (!this._eventBus) {
      this._eventBus = new EventBus();
    }
    return this._eventBus;
  }

  get gameService(): IGameService {
    if (!this._gameService) {
      this._gameService = new GameService(
        this.gameRepository,
        this.notificationService,
        this.webGameManager,
        this.eventBus  // Inject EventBus
      );
    }
    return this._gameService;
  }
}
```

## Testing

### EventBus Tests

**Location**: `src/lib/patterns/events/events.test.ts`

**Coverage** (21 tests):
- Subscribe and publish events
- Multiple subscribers for same event
- Unsubscribe functionality
- Async callback support
- Error handling in callbacks
- Event history tracking
- Event history size limits
- Subscriber count tracking
- Has subscribers check
- Registered events list
- Clear specific event
- Clear all events
- Publishing to event with no subscribers

### GameService EventBus Integration Tests

**Location**: `src/lib/patterns/service/GameService.eventbus.test.ts`

**Coverage** (15 tests):
- GAME_LAUNCHED event publishing (web and Python games)
- GAME_EXITED event publishing (web and Python games)
- GAME_ERROR event publishing
- Session duration calculation
- Timestamp accuracy
- Multiple subscribers
- EventBus optional dependency handling
- Launch time tracking and cleanup

## Benefits

### 1. Decoupling
Services don't need to know about analytics, logging, or other cross-cutting concerns.

### 2. Extensibility
Add new subscribers without modifying existing code:
```typescript
// Add error tracking
eventBus.subscribe(EventTypes.GAME_ERROR, async (data) => {
  await Sentry.captureException(data.error, {
    tags: { game_id: data.gameId },
  });
});
```

### 3. Testing
Easy to test components in isolation:
```typescript
const mockEventBus = {
  publish: vi.fn(),
  subscribe: vi.fn(),
};

const service = new GameService(
  mockRepository,
  mockNotificationService,
  mockWebGameManager,
  mockEventBus
);
```

### 4. Optional
Services work without EventBus (graceful degradation):
```typescript
const service = new GameService(
  repository,
  notificationService,
  webGameManager
  // No EventBus - events won't be published but service works fine
);
```

## Usage Examples

### Example 1: Analytics Tracking

```typescript
import { getEventBus, AnalyticsAdapter } from '$lib/patterns/events';
import { GoogleAnalyticsService } from './analytics';

const eventBus = getEventBus();
const adapter = new AnalyticsAdapter(
  eventBus,
  new GoogleAnalyticsService()
);

adapter.start();
```

### Example 2: Error Monitoring

```typescript
import { getEventBus, EventTypes } from '$lib/patterns/events';
import type { GameErrorEvent } from '$lib/patterns/events';
import * as Sentry from '@sentry/browser';

const eventBus = getEventBus();

eventBus.subscribe<GameErrorEvent>(EventTypes.GAME_ERROR, async (data) => {
  Sentry.captureException(data.error, {
    tags: {
      game_id: data.gameId,
      game_title: data.gameTitle,
    },
    timestamp: data.timestamp,
  });
});
```

### Example 3: User Activity Logging

```typescript
import { getEventBus, EventTypes } from '$lib/patterns/events';
import type { GameLaunchedEvent, GameExitedEvent } from '$lib/patterns/events';

const eventBus = getEventBus();

// Log all game activity
eventBus.subscribe<GameLaunchedEvent>(EventTypes.GAME_LAUNCHED, async (data) => {
  await fetch('/api/activity-log', {
    method: 'POST',
    body: JSON.stringify({
      type: 'game_launch',
      game_id: data.gameId,
      timestamp: data.timestamp,
    }),
  });
});

eventBus.subscribe<GameExitedEvent>(EventTypes.GAME_EXITED, async (data) => {
  await fetch('/api/activity-log', {
    method: 'POST',
    body: JSON.stringify({
      type: 'game_exit',
      game_id: data.gameId,
      duration_seconds: Math.round(data.duration / 1000),
      timestamp: data.timestamp,
    }),
  });
});
```

### Example 4: Achievement System

```typescript
import { getEventBus, EventTypes } from '$lib/patterns/events';
import type { GameExitedEvent } from '$lib/patterns/events';

const eventBus = getEventBus();

// Track total playtime achievements
let totalPlaytime = 0;

eventBus.subscribe<GameExitedEvent>(EventTypes.GAME_EXITED, async (data) => {
  totalPlaytime += data.duration;

  // Check achievements
  if (totalPlaytime >= 60 * 60 * 1000) { // 1 hour
    unlockAchievement('hour_of_play');
  }
  if (totalPlaytime >= 10 * 60 * 60 * 1000) { // 10 hours
    unlockAchievement('dedicated_gamer');
  }
});
```

## Best Practices

### 1. Type Safety
Always use TypeScript interfaces for event data:
```typescript
eventBus.subscribe<GameLaunchedEvent>(EventTypes.GAME_LAUNCHED, (data) => {
  // data is properly typed
  console.log(data.gameTitle);
});
```

### 2. Error Handling
EventBus handles errors gracefully, but subscribers should still handle their own errors:
```typescript
eventBus.subscribe(EventTypes.GAME_LAUNCHED, async (data) => {
  try {
    await sendToAnalytics(data);
  } catch (error) {
    console.error('Analytics failed:', error);
    // Don't throw - other subscribers should still execute
  }
});
```

### 3. Unsubscribe
Always unsubscribe when component unmounts:
```typescript
import { onDestroy } from 'svelte';

const unsubscribe = eventBus.subscribe(EventTypes.GAME_LAUNCHED, handler);

onDestroy(() => {
  unsubscribe();
});
```

### 4. Singleton Usage
Use `getEventBus()` for consistency:
```typescript
// Good
import { getEventBus } from '$lib/patterns/events';
const eventBus = getEventBus();

// Avoid
import { EventBus } from '$lib/patterns/events';
const eventBus = new EventBus(); // Creates separate instance
```

### 5. Event Naming
Use consistent event naming convention:
```typescript
const EventTypes = {
  // domain:action format
  GAME_LAUNCHED: 'game:launched',
  GAME_EXITED: 'game:exited',
  USER_LOGIN: 'user:login',
  SYSTEM_ALERT: 'system:alert',
} as const;
```

## Performance Considerations

### Event History
EventBus maintains last 100 events in memory. For high-frequency events, consider:
- Disabling history (modify EventBus implementation)
- Implementing event batching for analytics
- Using debouncing for expensive subscribers

### Async Subscribers
All subscribers are awaited. For non-critical operations, consider fire-and-forget:
```typescript
eventBus.subscribe(EventTypes.GAME_LAUNCHED, (data) => {
  // Don't await - fire and forget
  sendToAnalytics(data).catch(console.error);
});
```

## Future Enhancements

1. **Event Filtering**: Subscribe to event patterns (e.g., `game:*`)
2. **Priority Subscribers**: Execute critical subscribers first
3. **Event Replay**: Replay events for late subscribers
4. **Persistent History**: Save event history to localStorage
5. **Event Metrics**: Track subscriber performance and execution time

## Related Patterns

- [Repository Pattern](./REPOSITORY.md) - Data access abstraction
- [Service Layer](./SERVICE_LAYER.md) - Business logic with DI
- [Circuit Breaker](./CIRCUIT_BREAKER.md) - Fault tolerance

## References

- [Observer Pattern - Gang of Four](https://en.wikipedia.org/wiki/Observer_pattern)
- [Event-Driven Architecture](https://martinfowler.com/articles/201701-event-driven.html)
- [Pub/Sub Pattern](https://en.wikipedia.org/wiki/Publish%E2%80%93subscribe_pattern)
