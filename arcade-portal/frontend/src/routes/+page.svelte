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

  let focusedGame = $state<NavigationGame | null>(getFocusedGame());
  let currentCategory = $state('all');
  let gamepadManager = $state<GamepadManager | null>(null);
  let gamepadState = $state<GamepadConnectionState>({
    connected: 0,
    lastEvent: null,
    timestamp: Date.now()
  });
  let disconnectGamepadState = $state<(() => void) | null>(null);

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

<main class="arcade-cabinet">
  <header class="arcade-header">
    <h1 class="arcade-title">FRONTIER ARCADE</h1>
    {#if focusedGame}
      <div class="focused-game-title">{focusedGame.title.toUpperCase()}</div>
      <div class="game-status status-{focusedGame.status}">
        {focusedGame.status === 'playing' ? '▶ NOW PLAYING' : focusedGame.status === 'loading' ? '⏳ LOADING' : '✓ READY'}
      </div>
    {:else}
      <div class="insert-coin">INSERT COIN</div>
    {/if}
  </header>

  <section class="arcade-body">
    {#if data.error}
      <div class="arcade-alert">
        <div class="alert-text">OUT OF ORDER</div>
        <button class="retry-button" type="button" on:click={retryLoad} disabled={refreshing}>
          {refreshing ? 'RESTARTING...' : 'RETRY'}
        </button>
      </div>
    {/if}

    <NavigationGrid
      games={filteredGames}
      columns={3}
      initialFocusId={focusedGame?.id ?? null}
      on:focus={handleFocus}
      on:select={handleSelect}
      on:start={handleStart}
      on:back={handleBack}
      {gamepadManager}
    />
  </section>

  <footer class="arcade-footer">
    <div class="arcade-controls">
      <span class="control">🕹️ MOVE</span>
      <span class="control">🅰️ PLAY</span>
      <span class="control">START = EXIT</span>
    </div>
  </footer>
</main>

<style>
  /* ARCADE CABINET - CRT Screen Aesthetic */
  .arcade-cabinet {
    min-height: 100vh;
    max-width: 100vw;
    background: #000000;
    position: relative;
    display: flex;
    flex-direction: column;
    overflow-x: hidden;
  }

  /* CRT Scanline Effect */
  .arcade-cabinet::before {
    content: '';
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: repeating-linear-gradient(
      0deg,
      rgba(0, 0, 0, 0.15),
      rgba(0, 0, 0, 0.15) 1px,
      transparent 1px,
      transparent 2px
    );
    pointer-events: none;
    z-index: 1000;
  }

  /* Header - Arcade Marquee Style */
  .arcade-header {
    padding: var(--space-8) var(--space-6);
    text-align: center;
    background: linear-gradient(180deg, rgba(0,0,0,0.9) 0%, transparent 100%);
    position: relative;
    z-index: 2;
  }

  .arcade-title {
    font-family: var(--font-display);
    font-size: var(--text-4xl);
    color: var(--color-neon-blue);
    text-shadow: var(--glow-neon-blue);
    letter-spacing: 0.2em;
    margin: 0 0 var(--space-6) 0;
    animation: pulse-glow 2s ease-in-out infinite;
  }

  .focused-game-title {
    font-family: var(--font-arcade-marquee);
    font-size: var(--text-3xl);
    color: #FFFFFF;
    text-shadow: 0 0 20px #FFFFFF, 0 0 40px var(--color-neon-pink);
    letter-spacing: 0.1em;
    margin-top: var(--space-4);
  }

  .game-status {
    font-family: var(--font-display);
    font-size: var(--text-base);
    margin-top: var(--space-3);
    letter-spacing: 0.15em;
  }

  .game-status.status-playing {
    color: var(--color-neon-green);
    text-shadow: var(--glow-neon-green);
  }

  .game-status.status-loading {
    color: var(--color-neon-blue);
    text-shadow: var(--glow-neon-blue);
    animation: blink 1s step-start infinite;
  }

  .insert-coin {
    font-family: var(--font-display);
    font-size: var(--text-2xl);
    color: var(--color-cyber-yellow);
    text-shadow: 0 0 30px var(--color-cyber-yellow);
    letter-spacing: 0.2em;
    margin-top: var(--space-4);
    animation: blink 1.5s step-start infinite;
  }

  /* Body - Game Grid */
  .arcade-body {
    flex: 1;
    padding: var(--space-6);
    position: relative;
    z-index: 2;
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
  }

  .arcade-alert {
    background: rgba(255, 0, 0, 0.2);
    border: 3px solid var(--color-error);
    padding: var(--space-8);
    text-align: center;
    margin: var(--space-12) auto;
    max-width: 600px;
    box-shadow: var(--glow-error);
  }

  .alert-text {
    font-family: var(--font-display);
    font-size: var(--text-3xl);
    color: var(--color-error);
    text-shadow: var(--glow-error);
    letter-spacing: 0.15em;
    margin-bottom: var(--space-6);
  }

  .retry-button {
    font-family: var(--font-display);
    font-size: var(--text-base);
    padding: var(--space-4) var(--space-8);
    background: transparent;
    border: 3px solid var(--color-cyber-yellow);
    color: var(--color-cyber-yellow);
    text-shadow: 0 0 10px var(--color-cyber-yellow);
    letter-spacing: 0.1em;
    cursor: pointer;
    transition: all 0.2s;
  }

  .retry-button:hover:not(:disabled) {
    background: var(--color-cyber-yellow);
    color: #000000;
    box-shadow: 0 0 30px var(--color-cyber-yellow);
  }

  .retry-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Footer - Control Instructions */
  .arcade-footer {
    padding: var(--space-6);
    background: linear-gradient(0deg, rgba(0,0,0,0.9) 0%, transparent 100%);
    position: relative;
    z-index: 2;
  }

  .arcade-controls {
    display: flex;
    justify-content: center;
    gap: var(--space-12);
    font-family: var(--font-display);
    font-size: var(--text-lg);
    color: var(--color-neon-blue);
    text-shadow: 0 0 10px var(--color-neon-blue);
  }

  .control {
    letter-spacing: 0.1em;
  }

  /* Animations */
  @keyframes pulse-glow {
    0%, 100% {
      text-shadow: 0 0 20px var(--color-neon-blue), 0 0 40px var(--color-neon-blue);
    }
    50% {
      text-shadow: 0 0 30px var(--color-neon-blue), 0 0 60px var(--color-neon-blue), 0 0 90px var(--color-neon-blue);
    }
  }

  @keyframes blink {
    0%, 49% { opacity: 1; }
    50%, 100% { opacity: 0.3; }
  }
</style>
