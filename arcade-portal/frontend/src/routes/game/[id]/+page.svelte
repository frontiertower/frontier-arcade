<script lang="ts">
  import { page } from '$app/stores';
  import { mapApiGame } from '$stores';
  import type { ApiGame } from '$stores/games';
  import { goto } from '$app/navigation';
  import { onDestroy } from 'svelte';
  import { getWebGameManager } from '$lib/game-integration';
  import LoadingState from '$components/primitives/LoadingState.svelte';

  export let data: { game: ApiGame };
  const navigationGame = mapApiGame(data.game);
  const webGameManager = getWebGameManager({
    onLaunch: (sessionId) => {
      console.log('[Game] Launched session:', sessionId);
      launching = false;
      gameRunning = true;
    },
    onExit: (sessionId) => {
      console.log('[Game] Exited session:', sessionId);
      gameRunning = false;
    },
    onError: (error) => {
      console.error('[Game] Error:', error);
      launching = false;
      gameRunning = false;
    }
  });

  let launching = false;
  let gameRunning = false;

  function handleBack() {
    goto('/');
  }

  async function launchGame() {
    launching = true;

    try {
      if (navigationGame.type === 'web') {
        // Launch web game in iframe
        const port = data.game.metadata?.port || 3001;
        await webGameManager.launchWebGame(navigationGame.id, navigationGame.title, {
          port,
          allowFeatures: ['gamepad', 'fullscreen', 'autoplay', 'web-share']
        });
      } else {
        // Launch Python game via API
        const response = await fetch(`/api/launch`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gameId: navigationGame.id })
        });

        if (!response.ok) {
          throw new Error(`Failed to launch game: ${response.statusText}`);
        }

        launching = false;
        gameRunning = true;

        // Navigate back to portal to show running game
        goto('/');
      }
    } catch (error) {
      console.error('[Game] Launch error:', error);
      launching = false;
      alert('Failed to launch game. Please try again.');
    }
  }

  async function stopGame() {
    try {
      if (navigationGame.type === 'web') {
        webGameManager.returnToPortal();
      } else {
        const response = await fetch(`http://localhost:8000/api/v1/games/${navigationGame.id}/stop`, {
          method: 'POST'
        });

        if (!response.ok) {
          throw new Error(`Failed to stop game: ${response.statusText}`);
        }

        gameRunning = false;
      }
    } catch (error) {
      console.error('[Game] Stop error:', error);
      alert('Failed to stop game.');
    }
  }

  onDestroy(() => {
    // Cleanup if navigating away with game running
    if (webGameManager.isGameRunning()) {
      webGameManager.returnToPortal();
    }
  });
</script>

<section class="game-detail">
  <button class="back-button" type="button" on:click={handleBack}>← Back to Portal</button>

  <header class="detail-header">
    <h1>{navigationGame.title}</h1>
    <span class="detail-type">{navigationGame.type?.toUpperCase()}</span>
  </header>

  <p class="detail-description">{navigationGame.description}</p>

  <div class="detail-meta">
    {#if navigationGame.meta?.players}
      <div>
        <dt>Players</dt>
        <dd>{navigationGame.meta.players}</dd>
      </div>
    {/if}
    {#if navigationGame.meta?.genre}
      <div>
        <dt>Genre</dt>
        <dd>{navigationGame.meta.genre}</dd>
      </div>
    {/if}
    {#if navigationGame.meta?.duration}
      <div>
        <dt>Session</dt>
        <dd>{navigationGame.meta.duration}</dd>
      </div>
    {/if}
  </div>

  <div class="game-actions">
    {#if launching}
      <LoadingState type="spinner" size="md" text="Launching {navigationGame.title}..." />
    {:else if gameRunning}
      <button class="btn-stop" type="button" on:click={stopGame}>Stop Game</button>
    {:else}
      <button class="btn-launch" type="button" on:click={launchGame}>
        Launch {navigationGame.type === 'web' ? 'Web' : 'Python'} Game
      </button>
    {/if}
  </div>
</section>

<style>
  .game-detail {
    padding: var(--space-8);
    display: grid;
    gap: var(--space-4);
    max-width: 640px;
  }

  .back-button {
    align-self: flex-start;
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-full);
    border: 1px solid rgba(255, 255, 255, 0.3);
    background: transparent;
    color: inherit;
    cursor: pointer;
  }

  .detail-header {
    display: flex;
    align-items: center;
    gap: var(--space-4);
  }

  .detail-header h1 {
    margin: 0;
    font-size: var(--text-3xl);
  }

  .detail-type {
    font-size: var(--text-xs);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    padding: var(--space-1) var(--space-3);
    border-radius: var(--radius-full);
    border: 1px solid rgba(255, 255, 255, 0.2);
  }

  .detail-description {
    font-size: var(--text-base);
    color: rgba(255, 255, 255, 0.75);
  }

  .detail-meta {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: var(--space-4);
  }

  .detail-meta dt {
    font-size: var(--text-xs);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: rgba(255, 255, 255, 0.65);
  }

  .detail-meta dd {
    margin: 0;
    font-size: var(--text-sm);
  }

  .game-actions {
    margin-top: var(--space-6);
    display: flex;
    gap: var(--space-3);
  }

  .btn-launch,
  .btn-stop {
    padding: var(--space-3) var(--space-6);
    font-size: var(--text-base);
    font-weight: 600;
    border-radius: var(--radius-lg);
    border: none;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .btn-launch {
    background: linear-gradient(135deg, var(--primary-500), var(--primary-600));
    color: white;
  }

  .btn-launch:hover {
    background: linear-gradient(135deg, var(--primary-600), var(--primary-700));
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  }

  .btn-stop {
    background: var(--error-500);
    color: white;
  }

  .btn-stop:hover {
    background: var(--error-600);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
  }
</style>
