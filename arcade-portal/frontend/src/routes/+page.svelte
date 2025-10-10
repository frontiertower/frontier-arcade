<script lang="ts">
  import { onMount } from 'svelte';
  import { browser } from '$app/environment';
  import NavigationGrid from '$components/portal/NavigationGrid.svelte';
  import GamepadStatusIndicator from '$components/experience/GamepadStatusIndicator.svelte';
  import type { NavigationGame } from '$components/portal/NavigationGrid.svelte';
  import { GamepadManager } from '$lib/gamepad/gamepad-manager';
  import type { GamepadConnectionState } from '$lib/gamepad/gamepad-manager';
  import {
    gamesStore,
    gameCategories,
    gameCountStore,
    featuredGamesStore,
    setGameStatus,
    getFocusedGame,
    loadGames,
    mapApiGame,
    resetGames
  } from '$stores';
  import type { ApiGame } from '$stores/games';
  import { invalidate, goto } from '$app/navigation';

  let { data }: { data: { games: ApiGame[] | null; error: string | null; cached: boolean; cachedAt: string | null } } = $props();

  if (data.games) {
    loadGames(data.games.map(mapApiGame));
  } else {
    resetGames();
  }

  let focusedGame: NavigationGame | null = getFocusedGame();
  let currentCategory = 'featured';
  let gamepadManager: GamepadManager | null = null;
  let gamepadState: GamepadConnectionState = {
    connected: 0,
    lastEvent: null,
    timestamp: Date.now()
  };
  let disconnectGamepadState: (() => void) | null = null;

  let games = $derived($gamesStore);
  let availableGameCount = $derived($gameCountStore);
  let featuredGames = $derived($featuredGamesStore);

  let filteredGames = $derived(
    currentCategory === 'all'
      ? games
      : games.filter((game) => game.tags?.includes(currentCategory))
  );

  $effect(() => {
    if (filteredGames.length > 0) {
      if (!focusedGame || !filteredGames.some((game) => game.id === focusedGame?.id)) {
        focusedGame = filteredGames[0];
      }
    } else {
      focusedGame = null;
    }
  });

  onMount(() => {
    if (!browser) return;
    const manager = new GamepadManager();
    manager.start();
    gamepadManager = manager;
    disconnectGamepadState = manager.connection.subscribe((value) => {
      gamepadState = value;
    });

    return () => {
      disconnectGamepadState?.();
      manager.destroy();
      gamepadManager = null;
      gamepadState = {
        connected: 0,
        lastEvent: null,
        timestamp: Date.now()
      };
    };
  });

  function handleFocus(event: CustomEvent<{ game: NavigationGame }>) {
    focusedGame = event.detail.game;
  }

  async function handleSelect(event: CustomEvent<{ game: NavigationGame }>) {
    const { game } = event.detail;
    await launchGame(game);
  }

  async function handleStart(event: CustomEvent<{ game: NavigationGame | null }>) {
    const { game } = event.detail;
    if (!game) return;
    await launchGame(game);
  }

  async function handleBack(event: CustomEvent<{ game: NavigationGame | null }>) {
    const { game } = event.detail;
    if (!game) return;
    await stopGame(game);
  }

  async function launchGame(game: NavigationGame) {
    setGameStatus(game.id, 'loading');
    if (!browser) {
      setGameStatus(game.id, 'playing');
      return;
    }

    try {
      const response = await fetch(`/api/v1/games/${game.id}/launch`, { method: 'POST' });
      if (!response.ok) {
        throw new Error('Launch failed');
      }
      setGameStatus(game.id, 'playing');
    } catch (error) {
      console.error('[portal] failed to launch game', error);
      setGameStatus(game.id, 'available');
    }
  }

  async function stopGame(game: NavigationGame) {
    setGameStatus(game.id, 'loading');
    if (!browser) {
      setGameStatus(game.id, 'available');
      return;
    }

    try {
      const response = await fetch(`/api/v1/games/${game.id}/stop`, { method: 'POST' });
      if (!response.ok) {
        throw new Error('Stop failed');
      }
    } catch (error) {
      console.error('[portal] failed to stop game', error);
    } finally {
      setGameStatus(game.id, 'available');
    }
  }

  function selectCategory(categoryId: string) {
    currentCategory = categoryId;
  }

  const statusMessage = data.error ? 'Backend unreachable' : data.cached ? 'Cached metadata' : 'Live metadata';
  const lastSyncLabel = data.cachedAt ? new Date(data.cachedAt).toLocaleString() : '—';
  let refreshing = false;

  async function retryLoad() {
    if (refreshing) return;
    refreshing = true;
    try {
      await invalidate('api:games');
    } finally {
      refreshing = false;
    }
  }
</script>

<main class="portal-container">
  <header class="portal-header">
    <h1 class="portal-title">Frontier Arcade Portal</h1>
    <p class="portal-subtitle">Choose a game and press start to launch the cabinet.</p>
    <div class="portal-stats">
      <span class="stat-chip">Total Games: {availableGameCount}</span>
      <span class="stat-chip">Featured: {featuredGames.length}</span>
      <span class="stat-chip">Status: {statusMessage}</span>
      <span class="stat-chip">Last Sync: {lastSyncLabel}</span>
      <GamepadStatusIndicator state={gamepadState} />
    </div>
    {#if data.error}
      <div class="portal-alert" role="alert">
        <span class="alert-icon">⚠️</span>
        <span>Backend unreachable — retry once the API is online.</span>
        <button class="alert-action" type="button" on:click={retryLoad} disabled={refreshing}>
          {refreshing ? 'Retrying…' : 'Retry now'}
        </button>
      </div>
    {/if}
  </header>

  <section class="portal-body">
    <aside class="game-details" aria-live="polite">
      {#if focusedGame}
        <div class="game-preview-card">
          <h2 class="game-details-title">{focusedGame.title}</h2>
          <p class="game-details-description">{focusedGame.description}</p>

          <div class="game-meta-grid">
            {#if focusedGame.meta?.players}
              <div>
                <dt>Players</dt>
                <dd>{focusedGame.meta.players}</dd>
              </div>
            {/if}
            {#if focusedGame.meta?.genre}
              <div>
                <dt>Genre</dt>
                <dd>{focusedGame.meta.genre}</dd>
              </div>
            {/if}
            {#if focusedGame.meta?.duration}
              <div>
                <dt>Session</dt>
                <dd>{focusedGame.meta.duration}</dd>
              </div>
            {/if}
          </div>

          <div class="game-status-badge status-{focusedGame.status}">
            {focusedGame.status === 'playing'
              ? 'Currently playing'
              : focusedGame.status === 'loading'
              ? 'Loading'
              : focusedGame.status === 'unavailable'
              ? 'Unavailable'
              : 'Ready to launch'}
          </div>

          <button class="detail-link" type="button" on:click={() => goto(`/game/${focusedGame?.id}`)}>
            View details
          </button>
        </div>
      {:else}
        <div class="game-preview-card empty">
          <h2 class="game-details-title">No game focused</h2>
          <p class="game-details-description">
            Navigate the grid with your controller or arrow keys to see game details.
          </p>
        </div>
      {/if}
    </aside>

    <div class="game-grid-wrapper">
      <div class="filter-bar">
        {#each gameCategories as category}
          <button
            type="button"
            class="filter-button {currentCategory === category.id ? 'active' : ''}"
            on:click={() => selectCategory(category.id)}
          >
            {category.label}
          </button>
        {/each}
      </div>

      <NavigationGrid
        games={filteredGames}
        columns={4}
        initialFocusId={focusedGame?.id ?? null}
        on:focus={handleFocus}
        on:select={handleSelect}
        on:start={handleStart}
        on:back={handleBack}
        {gamepadManager}
      />
    </div>
  </section>

  <footer class="portal-footer">
    <div class="controls-hint">
      <span class="controls-hint-item">
        <span class="control-icon">⬆️⬇️⬅️➡️</span>
        Move focus
      </span>
      <span class="controls-hint-item">
        <span class="control-icon">🎮</span>
        Press <strong>A / Enter</strong> to launch
      </span>
      <span class="controls-hint-item">
        <span class="control-icon">⏹️</span>
        Hold <strong>Start</strong> to exit game
      </span>
    </div>
  </footer>
</main>

<style>
  .portal-body {
    display: grid;
    grid-template-columns: minmax(320px, 420px) 1fr;
    gap: var(--space-8);
    padding: var(--space-8);
  }

  .portal-alert {
    margin-top: var(--space-3);
    display: inline-flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-lg);
    background: rgba(255, 140, 0, 0.18);
    border: 1px solid rgba(255, 140, 0, 0.35);
    font-size: var(--text-sm);
    color: rgba(255, 255, 255, 0.85);
  }

  .alert-icon {
    font-size: var(--text-lg);
  }

  .alert-action {
    padding: var(--space-1) var(--space-3);
    border-radius: var(--radius-full);
    border: 1px solid rgba(255, 255, 255, 0.4);
    background: transparent;
    color: inherit;
    cursor: pointer;
  }

  .alert-action:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  @media (max-width: 1280px) {
    .portal-body {
      grid-template-columns: 1fr;
    }

    .game-grid-wrapper {
      order: 1;
    }

    .game-details {
      order: 2;
    }
  }

  .portal-stats {
    display: flex;
    gap: var(--space-3);
    margin-top: var(--space-3);
    flex-wrap: wrap;
  }

  .stat-chip {
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-full);
    background: rgba(139, 92, 246, 0.2);
    color: var(--color-frontier-200);
    font-size: var(--text-xs);
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .game-details {
    background: linear-gradient(135deg, rgba(26, 26, 26, 0.82), rgba(42, 42, 42, 0.88));
    border-radius: var(--radius-xl);
    padding: var(--space-6);
    border: 1px solid rgba(139, 92, 246, 0.25);
    box-shadow: var(--shadow-md);
    min-height: 300px;
  }

  .game-preview-card {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .game-preview-card.empty {
    align-items: center;
    text-align: center;
  }

  .game-details-title {
    font-size: var(--text-3xl);
    margin: 0;
    font-family: var(--font-display);
  }

  .game-details-description {
    margin: 0;
    font-size: var(--text-base);
    color: rgba(255, 255, 255, 0.78);
    line-height: var(--leading-relaxed);
  }

  .game-meta-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: var(--space-3);
  }

  .game-meta-grid dt {
    font-size: var(--text-xs);
    color: rgba(255, 255, 255, 0.6);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .game-meta-grid dd {
    margin: 0;
    font-size: var(--text-sm);
    font-weight: var(--font-semibold);
  }

  .game-status-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-full);
    font-size: var(--text-xs);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    background: rgba(139, 92, 246, 0.2);
  }

  .game-status-badge.status-playing {
    background: rgba(57, 255, 20, 0.18);
    color: var(--color-neon-green);
  }

  .game-status-badge.status-loading {
    background: rgba(0, 255, 255, 0.18);
    color: var(--color-neon-blue);
  }

  .game-status-badge.status-unavailable {
    background: rgba(102, 102, 102, 0.25);
    color: rgba(255, 255, 255, 0.6);
  }

  .detail-link {
    align-self: flex-start;
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-full);
    border: 1px solid rgba(167, 139, 250, 0.3);
    background: transparent;
    color: inherit;
    cursor: pointer;
    transition: all var(--transition-normal) var(--ease-out);
  }

  .detail-link:hover {
    border-color: var(--color-frontier-500);
    box-shadow: 0 0 10px rgba(167, 139, 250, 0.35);
  }

  .game-grid-wrapper {
    background: rgba(10, 10, 10, 0.6);
    border-radius: var(--radius-xl);
    border: 1px solid rgba(139, 92, 246, 0.2);
    box-shadow: var(--shadow-md);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .filter-bar {
    display: flex;
    gap: var(--space-3);
    padding: var(--space-4) var(--space-6) 0;
    flex-wrap: wrap;
  }

  .filter-button {
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-full);
    border: 1px solid rgba(139, 92, 246, 0.35);
    background: rgba(42, 42, 42, 0.9);
    color: rgba(255, 255, 255, 0.72);
    font-size: var(--text-xs);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    cursor: pointer;
    transition: all var(--transition-normal) var(--ease-out);
  }

  .filter-button.active {
    background: var(--color-frontier-600);
    color: white;
    box-shadow: var(--glow-primary);
  }

  .filter-button:hover,
  .filter-button:focus {
    border-color: var(--color-frontier-400);
    color: var(--color-frontier-200);
  }
</style>
