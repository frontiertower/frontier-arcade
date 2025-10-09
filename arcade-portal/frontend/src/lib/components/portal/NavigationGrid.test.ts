import { render, fireEvent, waitFor } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import NavigationGrid from './NavigationGrid.svelte';
import type { NavigationGame } from './NavigationGrid.svelte';

const demoGames: NavigationGame[] = [
  {
    id: 'alpha',
    title: 'Alpha Strike',
    description: 'Lead the charge in a neon-fronted battle.',
    status: 'available'
  },
  {
    id: 'beta',
    title: 'Beta Drift',
    description: 'Slide through procedurally generated tunnels.',
    status: 'available'
  },
  {
    id: 'gamma',
    title: 'Gamma Pulse',
    description: 'Harness pulsar energy to outwit opponents.',
    status: 'unavailable'
  },
  {
    id: 'delta',
    title: 'Delta Zone',
    description: 'Solve co-operative puzzles in sync.',
    status: 'available'
  }
];

function focusElement(id: string | null) {
  return document.querySelector<HTMLButtonElement>(`[data-focus-id="game-${id}"]`);
}

describe('NavigationGrid', () => {
  it('navigates with arrow keys and skips unavailable games', async () => {
    const { getByRole } = render(NavigationGrid, {
      props: {
        games: demoGames,
        columns: 2
      }
    });

    const grid = getByRole('grid');
    const alpha = focusElement('alpha');
    const beta = focusElement('beta');
    const delta = focusElement('delta');

    expect(alpha).toBeTruthy();
    expect(beta).toBeTruthy();
    expect(delta).toBeTruthy();

    await waitFor(() => {
      expect(document.activeElement).toBe(alpha);
    });

    await fireEvent.keyDown(document.activeElement ?? grid, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(beta);

    await fireEvent.keyDown(document.activeElement ?? grid, { key: 'ArrowRight' });
    // Wraps horizontally within the row
    expect(document.activeElement).toBe(alpha);

    await fireEvent.keyDown(document.activeElement ?? grid, { key: 'ArrowDown' });
    // Skips gamma (unavailable) and lands on delta
    expect(document.activeElement).toBe(delta);
  });

  it('emits select event when Enter is pressed', async () => {
    const { getByRole, component } = render(NavigationGrid, {
      props: {
        games: demoGames,
        columns: 2
      }
    });

    const selectSpy = vi.fn();
    const grid = getByRole('grid');
    grid.addEventListener('navigation-select', (event) => {
      const detail = (event as CustomEvent<{ game: NavigationGame }>).detail;
      selectSpy(detail.game.id);
    });

    const alpha = focusElement('alpha');
    await waitFor(() => {
      expect(document.activeElement).toBe(alpha);
    });

    await fireEvent.keyDown(document.activeElement ?? grid, { key: 'Enter' });

    expect(selectSpy).toHaveBeenCalledTimes(1);
    expect(selectSpy).toHaveBeenCalledWith('alpha');
  });
});
