<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export type GameStatus = 'available' | 'playing' | 'unavailable' | 'loading';

  export interface GameCardMedia {
    poster?: string;
    previewVideo?: string;
  }

  export interface GameCardMeta {
    players?: string;
    genre?: string;
    duration?: string;
  }

  export interface GameCardData {
    id: string;
    title: string;
    description?: string;
    media?: GameCardMedia;
    meta?: GameCardMeta;
    tags?: string[];
  }

  const dispatch = createEventDispatcher<{
    select: { game: GameCardData };
    focus: { game: GameCardData };
  }>();

  export let game: GameCardData;
  export let focused = false;
  export let status: GameStatus = 'available';
  export let showDescription = true;
  export let showMeta = true;

  $: statusLabel = getStatusLabel(status);
  $: statusClass = `status-pill status-${status}`;
  $: cardClasses = [
    'game-card',
    focused ? 'focused' : '',
    status === 'playing' ? 'playing' : '',
    status === 'unavailable' ? 'unavailable' : '',
    status === 'loading' ? 'loading' : ''
  ]
    .filter(Boolean)
    .join(' ');

  function getStatusLabel(value: GameStatus): string {
    switch (value) {
      case 'playing':
        return '▶ NOW PLAYING';
      case 'unavailable':
        return '✗ UNAVAILABLE';
      case 'loading':
        return '⏳ LOADING';
      default:
        return '✓ READY';
    }
  }

  function handleSelect() {
    if (status === 'unavailable') return;
    dispatch('select', { game });
  }

  function handleFocus() {
    dispatch('focus', { game });
  }
</script>

<button
  type="button"
  class={cardClasses}
  aria-pressed={status === 'playing'}
  aria-disabled={status === 'unavailable'}
  data-focus-id={`game-${game?.id ?? 'unknown'}`}
  on:click={handleSelect}
  on:focus={handleFocus}
  on:mouseenter={handleFocus}
>
  <div
    class="game-card__media"
    style={game?.media?.poster ? `background-image: url('${game.media.poster}')` : ''}
  >
    {#if status === 'loading'}
      <div class="game-card__loader">
        <span class="loader-ring"></span>
        <span class="loader-ring delay"></span>
      </div>
    {/if}
  </div>

  <div class="game-card__body">
    <div class="game-card__status">
      <span class={statusClass}>{statusLabel}</span>
    </div>

    <h3 class="game-card__title">{game?.title}</h3>

    {#if showDescription && game?.description}
      <p class="game-card__description">{game.description}</p>
    {/if}

    {#if showMeta && game?.meta}
      <dl class="game-card__meta">
        {#if game.meta.players}
          <div>
            <dt>Players</dt>
            <dd>{game.meta.players}</dd>
          </div>
        {/if}
        {#if game.meta.genre}
          <div>
            <dt>Genre</dt>
            <dd>{game.meta.genre}</dd>
          </div>
        {/if}
        {#if game.meta.duration}
          <div>
            <dt>Session</dt>
            <dd>{game.meta.duration}</dd>
          </div>
        {/if}
      </dl>
    {/if}
  </div>
</button>

<style>
  :global(:root) {
    --status-available-bg: rgba(139, 92, 246, 0.16);
    --status-playing-bg: rgba(57, 255, 20, 0.18);
    --status-unavailable-bg: rgba(102, 102, 102, 0.25);
    --status-loading-bg: rgba(0, 255, 255, 0.2);
  }

  button.game-card {
    position: relative;
    text-align: left;
    padding: var(--space-4);
    background: var(--surface-arcade-1);
    border-radius: var(--radius-game-card);
    border: var(--focus-border-width) solid transparent;
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    width: 100%;
    min-width: 0;
    aspect-ratio: 4 / 3;
    overflow: hidden;
    box-shadow: var(--shadow-md);
    color: inherit;
    transition: transform var(--transition-focus), box-shadow var(--transition-focus),
      border-color var(--transition-focus);
    cursor: pointer;
  }

  button.game-card.focused {
    transform: scale(1.05);
    box-shadow: var(--glow-primary);
    border-color: var(--color-frontier-500);
  }

  button.game-card.playing {
    border-color: var(--color-neon-green);
    box-shadow: var(--glow-success);
  }

  button.game-card.unavailable {
    cursor: not-allowed;
    opacity: 0.65;
  }

  button.game-card:focus-visible {
    outline: none;
    border-color: var(--color-frontier-400);
    box-shadow: 0 0 0 2px rgba(167, 139, 250, 0.45);
  }

  .game-card__media {
    position: relative;
    flex: 1;
    border-radius: calc(var(--radius-game-card) - var(--space-2));
    background: linear-gradient(135deg, rgba(107, 70, 193, 0.4), rgba(10, 10, 10, 0.8));
    background-size: cover;
    background-position: center;
    overflow: hidden;
  }

  .game-card__media::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(
      180deg,
      rgba(10, 10, 10, 0) 0%,
      rgba(10, 10, 10, 0.65) 85%,
      rgba(10, 10, 10, 0.85) 100%
    );
    pointer-events: none;
  }

  .game-card__loader {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    background: rgba(10, 10, 10, 0.65);
  }

  .loader-ring {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    border: 4px solid transparent;
    border-top-color: var(--color-game-loading);
    border-right-color: rgba(0, 255, 255, 0.35);
    animation: spin 1.2s linear infinite;
  }

  .loader-ring.delay {
    position: absolute;
    width: 96px;
    height: 96px;
    border-top-color: rgba(0, 255, 255, 0.2);
    border-right-color: transparent;
    animation-delay: 0.35s;
  }

  .game-card__body {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-1) var(--space-1) var(--space-2);
    z-index: 1;
  }

  .game-card__status {
    display: flex;
    justify-content: flex-end;
  }

  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-3) var(--space-5);
    border-radius: var(--radius-full);
    font-size: var(--text-sm);
    font-weight: var(--font-bold);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    border: 2px solid transparent;
    transition: padding 0.3s ease, font-size 0.3s ease, border-width 0.3s ease,
                text-shadow 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
  }

  button.game-card.focused .status-pill {
    padding: var(--space-4) var(--space-6);
    font-size: var(--text-base);
    border-width: 3px;
  }

  .status-available {
    background: var(--status-available-bg);
    color: var(--color-frontier-300);
    text-shadow: 0 0 10px var(--color-frontier-300);
    border-color: var(--color-frontier-400);
  }

  button.game-card.focused .status-available {
    text-shadow: 0 0 20px var(--color-frontier-300), 0 0 40px var(--color-frontier-300);
    border-color: var(--color-frontier-300);
  }

  .status-playing {
    background: var(--status-playing-bg);
    color: var(--color-neon-green);
    text-shadow: 0 0 15px var(--color-neon-green);
    border-color: var(--color-neon-green);
    animation: pulse-playing 1.5s ease-in-out infinite;
  }

  button.game-card.focused .status-playing {
    text-shadow: 0 0 25px var(--color-neon-green), 0 0 50px var(--color-neon-green), 0 0 75px var(--color-neon-green);
    box-shadow: 0 0 30px var(--color-neon-green);
  }

  .status-unavailable {
    background: var(--status-unavailable-bg);
    color: #aaaaaa;
    border-color: #666666;
  }

  .status-loading {
    background: var(--status-loading-bg);
    color: var(--color-neon-blue);
    text-shadow: 0 0 15px var(--color-neon-blue);
    border-color: var(--color-neon-blue);
    animation: pulse-loading 1s ease-in-out infinite;
  }

  button.game-card.focused .status-loading {
    text-shadow: 0 0 25px var(--color-neon-blue), 0 0 50px var(--color-neon-blue);
    box-shadow: 0 0 30px var(--color-neon-blue);
  }

  .game-card__title {
    margin: 0;
    font-size: var(--text-xl);
    font-family: var(--font-display);
    color: #ffffff;
  }

  .game-card__description {
    margin: 0;
    font-size: var(--text-sm);
    color: rgba(255, 255, 255, 0.78);
    line-height: var(--leading-normal);
  }

  .game-card__meta {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
    gap: var(--space-2);
    margin: 0;
    font-size: var(--text-xs);
  }

  .game-card__meta dt {
    font-weight: var(--font-semibold);
    color: rgba(255, 255, 255, 0.65);
  }

  .game-card__meta dd {
    margin: 0;
    color: rgba(255, 255, 255, 0.9);
    font-weight: var(--font-medium);
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  @keyframes pulse-playing {
    0%, 100% {
      text-shadow: 0 0 15px var(--color-neon-green);
      border-color: var(--color-neon-green);
    }
    50% {
      text-shadow: 0 0 30px var(--color-neon-green), 0 0 60px var(--color-neon-green);
      border-color: rgba(57, 255, 20, 0.5);
    }
  }

  @keyframes pulse-loading {
    0%, 100% {
      text-shadow: 0 0 15px var(--color-neon-blue);
      opacity: 1;
    }
    50% {
      text-shadow: 0 0 30px var(--color-neon-blue), 0 0 60px var(--color-neon-blue);
      opacity: 0.7;
    }
  }
</style>
