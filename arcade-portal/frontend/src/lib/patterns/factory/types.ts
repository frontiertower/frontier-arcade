/**
 * Factory Pattern Types
 *
 * Defines interfaces for polymorphic game launching across different game types.
 */

import type { Game } from '$lib/stores/games.svelte';

/**
 * Launch options for game launchers
 */
export interface LaunchOptions {
  enableFullscreen?: boolean;
  enableSound?: boolean;
  features?: string[];
  onExit?: () => void;
}

/**
 * Game session information
 */
export interface GameSession {
  gameId: string;
  gameTitle: string;
  startTime: number;
  launcher: string;
}

/**
 * Launcher statistics
 */
export interface LauncherStatistics {
  gamesLaunched: number;
  gamesRunning: number;
  totalUptime: number;
  errors: number;
}

/**
 * Game Launcher Interface
 *
 * Common interface for all game launcher implementations.
 * Follows the Strategy pattern for polymorphic behavior.
 */
export interface IGameLauncher {
  /**
   * Launch a game with optional configuration
   */
  launch(game: Game, options?: LaunchOptions): Promise<void>;

  /**
   * Stop a running game
   */
  stop(gameId: string): Promise<void>;

  /**
   * Check if a specific game is currently running
   */
  isRunning(gameId: string): boolean;

  /**
   * Get current session information if game is running
   */
  getSession(gameId: string): GameSession | null;

  /**
   * Get launcher statistics
   */
  getStatistics(): LauncherStatistics;

  /**
   * Get launcher type identifier
   */
  readonly type: string;
}

/**
 * Game Launcher Factory Interface
 *
 * Factory for creating appropriate game launchers based on game type.
 */
export interface IGameLauncherFactory {
  /**
   * Register a launcher for a specific game type
   */
  register(gameType: string, launcher: IGameLauncher): void;

  /**
   * Create/retrieve launcher for a game
   */
  getLauncher(game: Game): IGameLauncher;

  /**
   * Check if launcher is registered for a game type
   */
  hasLauncher(gameType: string): boolean;

  /**
   * Get list of supported game types
   */
  getSupportedTypes(): string[];
}
