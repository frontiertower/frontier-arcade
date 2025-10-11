<script lang="ts">
  import { browser } from '$app/environment';
  import { tick } from 'svelte';
  import { afterUpdate, createEventDispatcher, onDestroy, onMount } from 'svelte';
  import GameCard, { type GameCardData, type GameStatus } from './GameCard.svelte';
  import {
    createFocusManager,
    type FocusManager,
    type FocusSnapshot,
    type Direction
  } from '$components/experience/focus-manager';
  import type { GamepadManager, GamepadNavigationHandlers } from '$lib/gamepad/gamepad-manager';

  export interface NavigationGame extends GameCardData {
    status?: GameStatus;
    type?: 'python' | 'web';
  }

  interface NavigationGridEvents {
    select: { game: NavigationGame };
    focus: { game: NavigationGame };
    back: { game: NavigationGame | null };
    start: { game: NavigationGame | null };
  }

  export let games: NavigationGame[] = [];
  export let columns = 4;
  export let wrapHorizontal = true;
  export let initialFocusId: string | null = null;
  export let enablePointerFocus = true;
  export let gamepadManager: GamepadManager | null = null;

  const dispatch = createEventDispatcher<NavigationGridEvents>();
  const focusManager: FocusManager = createFocusManager({ wrapHorizontal });

  let focusedId: string | null = null;
  let gridElement: HTMLElement;
  let initialFocusApplied = false;
  let normalizedColumns = Math.max(1, Math.floor(columns));
  $: normalizedColumns = Math.max(1, Math.floor(columns));
  let lastAttachedGamepad: GamepadManager | null = null;
  let detachGamepad: (() => void) | null = null;

  const unsubscribe = focusManager.subscribe((snapshot: FocusSnapshot | null) => {
    focusedId = snapshot?.id ?? null;
  });

  const gamepadHandlers: GamepadNavigationHandlers = {
    move: (direction) => {
      focusManager.move(direction);
    },
    select: () => {
      focusManager.select();
    },
    back: () => {
      const current = focusManager.getCurrent();
      const game = (current?.data?.game as NavigationGame) ?? null;
      dispatch('back', { game });
    },
    start: () => {
      const current = focusManager.getCurrent();
      const game = (current?.data?.game as NavigationGame) ?? null;
      dispatch('start', { game });
    }
  };

  onDestroy(() => {
    unsubscribe();
    focusManager.reset();
    detachGamepad?.();
  });

  $: if (gamepadManager !== lastAttachedGamepad) {
    detachGamepad?.();
    lastAttachedGamepad = gamepadManager;
    if (gamepadManager) {
      detachGamepad = gamepadManager.attach(gamepadHandlers);
    } else {
      detachGamepad = null;
    }
  }

  function isAvailable(game: NavigationGame): boolean {
    return game.status !== 'unavailable';
  }

  async function syncFocusables(): Promise<void> {
    if (!browser || !gridElement) return;

    await tick();

    normalizedColumns = Math.max(1, Math.floor(columns));
    const seenIds = new Set<string>();

    games.forEach((game, index) => {
      const element = gridElement?.querySelector<HTMLElement>(`[data-focus-id="game-${game.id}"]`);
      if (!element) return;

      focusManager.register({
        id: game.id,
        element,
        gridPosition: {
          row: Math.floor(index / normalizedColumns),
          column: index % normalizedColumns
        },
        status: isAvailable(game) ? 'default' : 'disabled',
        data: { game },
        onFocus: () => emitFocus(game),
        onSelect: () => emitSelect(game)
      });

      seenIds.add(game.id);
    });

    focusManager.prune(seenIds);

    if (!games.length) {
      focusManager.clearFocus();
      return;
    }

    const availableIds = games.filter(isAvailable).map((game) => game.id);
    const current = focusManager.getCurrent();
    const initialCandidate =
      !initialFocusApplied && initialFocusId && availableIds.includes(initialFocusId)
        ? initialFocusId
        : null;

    if (!current || !availableIds.includes(current.id)) {
      const fallbackId = initialCandidate ?? availableIds[0] ?? games[0]?.id;
      if (fallbackId) {
        focusManager.focus(fallbackId);
      }
    } else if (initialCandidate && current.id !== initialCandidate) {
      focusManager.focus(initialCandidate);
    }

    if (!initialFocusApplied && (initialCandidate || focusManager.getCurrent())) {
      initialFocusApplied = true;
    }
  }

  onMount(async () => {
    await syncFocusables();
  });

  afterUpdate(() => {
    syncFocusables();
  });

  function handleNavigation(direction: Direction): void {
    const handled = focusManager.move(direction);
    if (handled) {
      // prevent scroll-jank in parent listeners by keeping events local
    }
  }

  function handleKeydown(event: KeyboardEvent): void {
    const key = event.key;
    if (key.startsWith('Arrow') || key === 'Enter' || key === ' ' || key === 'Spacebar') {
      event.preventDefault();
      event.stopPropagation();
    }

    switch (key) {
      case 'ArrowRight':
        handleNavigation('right');
        break;
      case 'ArrowLeft':
        handleNavigation('left');
        break;
      case 'ArrowUp':
        handleNavigation('up');
        break;
      case 'ArrowDown':
        handleNavigation('down');
        break;
      case 'Enter':
      case ' ':
      case 'Spacebar': {
        focusManager.select();
        break;
      }
      default:
        break;
    }
  }

  function handleCardFocus(
    event: CustomEvent<{ game: NavigationGame }>,
    game: NavigationGame
  ): void {
    event.stopPropagation();
    focusManager.focus(game.id);
  }

  function handleCardSelect(
    event: CustomEvent<{ game: NavigationGame }>,
    game: NavigationGame
  ): void {
    event.stopPropagation();
    emitSelect(game);
  }

  function handlePointerEnter(game: NavigationGame): void {
    if (!enablePointerFocus || !isAvailable(game)) return;
    focusManager.focus(game.id);
  }

  function emitFocus(game: NavigationGame): void {
    dispatch('focus', { game });
    gridElement?.dispatchEvent(
      new CustomEvent('navigation-focus', {
        detail: { game },
        bubbles: true,
        composed: true
      })
    );
  }

  function emitSelect(game: NavigationGame): void {
    dispatch('select', { game });
    gridElement?.dispatchEvent(
      new CustomEvent('navigation-select', {
        detail: { game },
        bubbles: true,
        composed: true
      })
    );
  }
</script>

<div
  class="navigation-grid"
  bind:this={gridElement}
  style={`--nav-grid-columns: ${normalizedColumns}`}
  role="grid"
  tabindex="0"
  aria-label="Arcade game selection"
  on:keydown={handleKeydown}
  on:focus={() => {
    if (!focusManager.getCurrent() && games.length) {
      const firstAvailable =
        games.find((game) => game.status !== 'unavailable') ?? games[0];
      focusManager.focus(firstAvailable.id);
    }
  }}
>
  {#if games.length === 0}
    <div class="navigation-grid__empty" role="presentation">
      <slot name="empty">
        <div class="empty-state">
          <div class="empty-state-icon">🕹️</div>
          <div class="empty-state-title">No games available</div>
          <p class="empty-state-description">
            Add games to the portal to see them appear in the navigation grid.
          </p>
        </div>
      </slot>
    </div>
  {:else}
    {#each games as game (game.id)}
      <div class="navigation-grid__cell" role="presentation">
        <GameCard
          game={game}
          focused={game.id === focusedId}
          status={game.status ?? 'available'}
          on:focus={(event) => handleCardFocus(event, game)}
          on:mouseenter={() => handlePointerEnter(game)}
          on:select={(event) => handleCardSelect(event, game)}
        />
      </div>
    {/each}
  {/if}
</div>

<style>
  .navigation-grid {
    --nav-grid-columns: 4;
    display: grid;
    grid-template-columns: repeat(var(--nav-grid-columns), minmax(0, 1fr));
    gap: var(--game-grid-gap);
    padding: var(--space-8);
    outline: none;
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
  }

  .navigation-grid:focus-visible {
    outline: 2px solid var(--color-frontier-500);
    outline-offset: 6px;
  }

  .navigation-grid__cell {
    display: flex;
    justify-content: center;
  }

  .navigation-grid:focus-within .navigation-grid__cell :global(.game-card:not(.focused)) {
    opacity: 0.92;
  }

  .navigation-grid__empty {
    grid-column: 1 / -1;
  }
</style>
