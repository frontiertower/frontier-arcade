import { browser } from '$app/environment';
import type { Direction } from '$components/experience/focus-manager';
import { writable, type Readable } from 'svelte/store';

interface ButtonState {
  pressed: boolean;
  value: number;
}

type SimpleGamepad = Gamepad & {
  buttons: readonly ButtonState[];
};

export interface GamepadNavigationHandlers {
  move: (direction: Direction) => void;
  select: () => void;
  back?: () => void;
  start?: () => void;
}

export type GamepadConnectionEvent = 'connected' | 'disconnected';

export interface GamepadConnectionState {
  connected: number;
  lastEvent: GamepadConnectionEvent | null;
  timestamp: number;
}

function isGamepadSupported(): boolean {
  return browser && typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function';
}

const BUTTON_INDEX = {
  select: 0, // A / Cross
  back: 1, // B / Circle
  start: 9,
  up: 12,
  down: 13,
  left: 14,
  right: 15
} as const;

const createConnectionState = () =>
  writable<GamepadConnectionState>({
    connected: 0,
    lastEvent: null,
    timestamp: Date.now()
  });

export class GamepadManager {
  private handlers: GamepadNavigationHandlers | null = null;
  private rafId: number | null = null;
  private previousButtons: Map<number, boolean[]> = new Map();
  private connectedPads: Set<number> = new Set();
  private running = false;
  private connectionStore = createConnectionState();
  private lastConnectionCount = 0;

  public readonly connection: Readable<GamepadConnectionState> = {
    subscribe: this.connectionStore.subscribe
  };

  start(): void {
    if (!isGamepadSupported() || this.running) return;
    this.running = true;

    window.addEventListener('gamepadconnected', this.handleConnected);
    window.addEventListener('gamepaddisconnected', this.handleDisconnected);
    this.pollGamepads();
  }

  attach(handlers: GamepadNavigationHandlers): () => void {
    this.handlers = handlers;
    return () => {
      if (this.handlers === handlers) {
        this.handlers = null;
      }
    };
  }

  detach(): void {
    this.handlers = null;
  }

  destroy(): void {
    this.detach();
    if (!this.running) return;
    this.running = false;

    window.removeEventListener('gamepadconnected', this.handleConnected);
    window.removeEventListener('gamepaddisconnected', this.handleDisconnected);

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    this.previousButtons.clear();
    this.connectedPads.clear();
    this.lastConnectionCount = 0;
    this.connectionStore.set({
      connected: 0,
      lastEvent: null,
      timestamp: Date.now()
    });
  }

  private handleConnected = (event: GamepadEvent): void => {
    this.connectedPads.add(event.gamepad.index);
    this.connectionStore.set({
      connected: this.connectedPads.size,
      lastEvent: 'connected',
      timestamp: Date.now()
    });
  };

  private handleDisconnected = (event: GamepadEvent): void => {
    this.connectedPads.delete(event.gamepad.index);
    this.previousButtons.delete(event.gamepad.index);
    this.connectionStore.set({
      connected: this.connectedPads.size,
      lastEvent: 'disconnected',
      timestamp: Date.now()
    });
  };

  private pollGamepads = (): void => {
    if (!this.running) return;

    const gamepads = navigator.getGamepads() as (SimpleGamepad | null)[];
    for (const gamepad of gamepads) {
      if (!gamepad) continue;
      this.connectedPads.add(gamepad.index);
      this.processGamepad(gamepad);
    }

    if (this.connectedPads.size !== this.lastConnectionCount) {
      this.lastConnectionCount = this.connectedPads.size;
      this.connectionStore.set({
        connected: this.connectedPads.size,
        lastEvent: null,
        timestamp: Date.now()
      });
    }

    this.rafId = requestAnimationFrame(this.pollGamepads);
  };

  private processGamepad(gamepad: SimpleGamepad): void {
    if (!this.handlers) return;

    const previousStates = this.previousButtons.get(gamepad.index) ?? [];
    const currentStates = gamepad.buttons.map((button) => Boolean(button?.pressed));
    this.previousButtons.set(gamepad.index, currentStates);

    const buttonPressed = (index: number): boolean =>
      Boolean(currentStates[index] && !previousStates[index]);

    if (buttonPressed(BUTTON_INDEX.left)) {
      this.handlers.move('left');
    } else if (buttonPressed(BUTTON_INDEX.right)) {
      this.handlers.move('right');
    } else if (buttonPressed(BUTTON_INDEX.up)) {
      this.handlers.move('up');
    } else if (buttonPressed(BUTTON_INDEX.down)) {
      this.handlers.move('down');
    }

    if (buttonPressed(BUTTON_INDEX.select)) {
      this.handlers.select();
    }

    if (buttonPressed(BUTTON_INDEX.back)) {
      this.handlers.back?.();
    }

    if (buttonPressed(BUTTON_INDEX.start)) {
      this.handlers.start?.();
    }
  }
}
