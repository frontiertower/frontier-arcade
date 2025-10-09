import { describe, expect, it, vi } from 'vitest';
import { createFocusManager } from './focus-manager';

function createButton(label: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  document.body.appendChild(button);
  return button;
}

function cleanupButtons(buttons: HTMLElement[]): void {
  buttons.forEach((button) => button.remove());
}

describe('focus-manager', () => {
  it('moves horizontally with wrap enabled', () => {
    const buttons = ['One', 'Two', 'Three'].map(createButton);
    const manager = createFocusManager({ wrapHorizontal: true });

    buttons.forEach((button, index) => {
      manager.register({
        id: `item-${index}`,
        element: button,
        gridPosition: { row: 0, column: index }
      });
    });

    manager.focus('item-0');
    expect(document.activeElement).toBe(buttons[0]);

    manager.move('right');
    expect(document.activeElement).toBe(buttons[1]);

    manager.move('right');
    expect(document.activeElement).toBe(buttons[2]);

    manager.move('right');
    expect(document.activeElement).toBe(buttons[0]); // wrapped

    cleanupButtons(buttons);
  });

  it('prioritises nearest item vertically', () => {
    const layout = [
      { id: 'top-left', row: 0, column: 0 },
      { id: 'top-right', row: 0, column: 1 },
      { id: 'bottom-left', row: 1, column: 0 },
      { id: 'bottom-right', row: 2, column: 1 }
    ];
    const buttons = layout.map(({ id }) => createButton(id));
    const manager = createFocusManager({ wrapHorizontal: true });

    layout.forEach((item, index) => {
      manager.register({
        id: item.id,
        element: buttons[index],
        gridPosition: { row: item.row, column: item.column }
      });
    });

    manager.focus('top-right');
    manager.move('down');
    expect(document.activeElement?.textContent).toBe('bottom-right');

    manager.move('up');
    expect(document.activeElement?.textContent).toBe('top-right');

    cleanupButtons(buttons);
  });

  it('invokes onSelect handler for current focus', () => {
    const button = createButton('Launch');
    const onSelect = vi.fn();
    const manager = createFocusManager();

    manager.register({
      id: 'launch',
      element: button,
      gridPosition: { row: 0, column: 0 },
      onSelect
    });

    manager.focus('launch');
    manager.select();

    expect(onSelect).toHaveBeenCalledTimes(1);

    cleanupButtons([button]);
  });
});
