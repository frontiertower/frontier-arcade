/**
 * Game Launcher Factory
 *
 * Factory for creating and managing game launchers.
 * Implements the Factory Method pattern for polymorphic game launching.
 */

import type { Game } from '$lib/stores/games.svelte';
import type { IGameLauncher, IGameLauncherFactory } from './types';
import { WebGameLauncher } from './WebGameLauncher';
import { PythonGameLauncher } from './PythonGameLauncher';

export class GameLauncherFactory implements IGameLauncherFactory {
  private static instance: GameLauncherFactory | null = null;
  private launchers = new Map<string, IGameLauncher>();

  private constructor() {
    // Register default launchers
    this.registerDefaultLaunchers();
  }

  /**
   * Get singleton instance
   */
  static getInstance(): GameLauncherFactory {
    if (!GameLauncherFactory.instance) {
      GameLauncherFactory.instance = new GameLauncherFactory();
    }
    return GameLauncherFactory.instance;
  }

  /**
   * Reset singleton (for testing)
   */
  static reset(): void {
    GameLauncherFactory.instance = null;
  }

  register(gameType: string, launcher: IGameLauncher): void {
    if (this.launchers.has(gameType)) {
      console.warn(`Launcher for game type "${gameType}" already registered. Overwriting.`);
    }
    this.launchers.set(gameType, launcher);
  }

  getLauncher(game: Game): IGameLauncher {
    const launcher = this.launchers.get(game.type);
    if (!launcher) {
      throw new Error(
        `No launcher registered for game type: ${game.type}. ` +
        `Supported types: ${this.getSupportedTypes().join(', ')}`
      );
    }
    return launcher;
  }

  hasLauncher(gameType: string): boolean {
    return this.launchers.has(gameType);
  }

  getSupportedTypes(): string[] {
    return Array.from(this.launchers.keys());
  }

  /**
   * Register default launchers for built-in game types
   */
  private registerDefaultLaunchers(): void {
    // Register web game launcher
    this.register('web', new WebGameLauncher());

    // Register Python game launcher
    this.register('python', new PythonGameLauncher());
  }

  /**
   * Get all registered launchers (for debugging/testing)
   */
  getAllLaunchers(): Map<string, IGameLauncher> {
    return new Map(this.launchers);
  }
}

/**
 * Get singleton factory instance
 */
export const getGameLauncherFactory = () => GameLauncherFactory.getInstance();
