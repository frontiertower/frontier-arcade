<script lang="ts">
  import { page } from '$app/stores';
  import { mapApiGame } from '$stores';
  import type { ApiGame } from '$stores/games';
  import { goto } from '$app/navigation';

  export let data: { game: ApiGame };
  const navigationGame = mapApiGame(data.game);

  function handleBack() {
    goto('/');
  }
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
</style>
