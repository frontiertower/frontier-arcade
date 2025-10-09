import { writable, type Readable } from 'svelte/store';
import { browser } from '$app/environment';

export type Direction = 'up' | 'down' | 'left' | 'right';
export type FocusStatus = 'default' | 'disabled' | 'busy';

export interface FocusGridPosition {
  row: number;
  column: number;
}

export interface FocusSnapshot {
  id: string;
  element: HTMLElement;
  gridPosition: FocusGridPosition;
  status: FocusStatus;
  data?: Record<string, unknown>;
}

export interface FocusableItem {
  id: string;
  element: HTMLElement;
  gridPosition: FocusGridPosition;
  status?: FocusStatus;
  data?: Record<string, unknown>;
  onFocus?: (snapshot: FocusSnapshot) => void;
  onBlur?: (snapshot: FocusSnapshot) => void;
  onSelect?: (snapshot: FocusSnapshot) => void;
}

export interface FocusManagerOptions {
  wrapHorizontal?: boolean;
  preventScroll?: boolean;
}

type InternalFocusable = Required<Omit<FocusableItem, 'status'>> &
  Pick<FocusableItem, 'status' | 'data' | 'onFocus' | 'onBlur' | 'onSelect'> & {
    status: FocusStatus;
  };

const defaultOptions: FocusManagerOptions = {
  wrapHorizontal: true,
  preventScroll: true
};

const canUseDOM = browser || typeof window !== 'undefined';

function toSnapshot(item: InternalFocusable): FocusSnapshot {
  return {
    id: item.id,
    element: item.element,
    gridPosition: item.gridPosition,
    status: item.status,
    data: item.data
  };
}

const isFocusable = (item: InternalFocusable) => item.status === 'default';

const comparePosition = (a: InternalFocusable, b: InternalFocusable) => {
  if (a.gridPosition.row === b.gridPosition.row) {
    return a.gridPosition.column - b.gridPosition.column;
  }
  return a.gridPosition.row - b.gridPosition.row;
};

export interface FocusManager extends Readable<FocusSnapshot | null> {
  register(item: FocusableItem): () => void;
  unregister(id: string): void;
  prune(validIds: Set<string>): void;
  focus(id: string | null): boolean;
  move(direction: Direction): boolean;
  select(): FocusSnapshot | null;
  clearFocus(): void;
  reset(): void;
  getCurrent(): FocusSnapshot | null;
}

export function createFocusManager(options: FocusManagerOptions = {}): FocusManager {
  const resolvedOptions = { ...defaultOptions, ...options };
  const items = new Map<string, InternalFocusable>();
  const order: string[] = [];
  const { subscribe, set } = writable<FocusSnapshot | null>(null);

  let currentId: string | null = null;

  function getInternalCurrent(): InternalFocusable | null {
    if (!currentId) return null;
    return items.get(currentId) ?? null;
  }

  function register(item: FocusableItem): () => void {
    if (!canUseDOM) {
      return () => undefined;
    }

    const internal: InternalFocusable = {
      ...item,
      status: item.status ?? 'default'
    };

    items.set(item.id, internal);
    if (!order.includes(item.id)) {
      order.push(item.id);
    }

    return () => unregister(item.id);
  }

  function unregister(id: string): void {
    const existing = items.get(id);
    if (!existing) return;

    items.delete(id);
    const index = order.indexOf(id);
    if (index >= 0) {
      order.splice(index, 1);
    }

    if (currentId === id) {
      currentId = null;
      set(null);
      existing.onBlur?.(toSnapshot(existing));
      focusFirstAvailable();
    }
  }

  function prune(validIds: Set<string>): void {
    Array.from(items.keys()).forEach((id) => {
      if (!validIds.has(id)) {
        unregister(id);
      }
    });
  }

  function focus(id: string | null): boolean {
    if (!canUseDOM) return false;
    if (!id) {
      clearFocus();
      return false;
    }

    const next = items.get(id);
    if (!next || !isFocusable(next)) {
      return false;
    }

    if (currentId === id) {
      return true;
    }

    const previous = getInternalCurrent();
    currentId = id;
    const snapshot = toSnapshot(next);

    set(snapshot);

    if (resolvedOptions.preventScroll) {
      next.element.focus({ preventScroll: true });
    } else {
      next.element.focus();
    }

    next.onFocus?.(snapshot);

    if (previous && previous.id !== next.id) {
      previous.onBlur?.(toSnapshot(previous));
    }

    return true;
  }

  function clearFocus(): void {
    if (!canUseDOM) return;
    const previous = getInternalCurrent();
    currentId = null;
    set(null);
    previous?.onBlur?.(toSnapshot(previous));
  }

  function reset(): void {
    items.clear();
    order.length = 0;
    clearFocus();
  }

  function getOrderedFocusables(): InternalFocusable[] {
    return Array.from(items.values()).sort(comparePosition);
  }

  function focusFirstAvailable(): boolean {
    const next = getOrderedFocusables().find(isFocusable);
    if (!next) {
      clearFocus();
      return false;
    }
    return focus(next.id);
  }

  function move(direction: Direction): boolean {
    const current = getInternalCurrent();
    if (!current) {
      return focusFirstAvailable();
    }

    const target = findNextFocusable(direction, current);
    if (!target) return false;

    return focus(target.id);
  }

  function findNextFocusable(
    direction: Direction,
    current: InternalFocusable
  ): InternalFocusable | null {
    const ordered = getOrderedFocusables().filter(isFocusable);
    if (!ordered.length) return null;

    const { row, column } = current.gridPosition;

    if (direction === 'left' || direction === 'right') {
      const sameRow = ordered
        .filter((item) => item.gridPosition.row === row)
        .sort((a, b) => a.gridPosition.column - b.gridPosition.column);
      if (!sameRow.length) return null;

      if (direction === 'left') {
        const leftCandidates = sameRow.filter((item) => item.gridPosition.column < column);
        if (leftCandidates.length) {
          return leftCandidates[leftCandidates.length - 1];
        }
        return resolvedOptions.wrapHorizontal ? sameRow[sameRow.length - 1] : null;
      }

      const rightCandidates = sameRow.filter((item) => item.gridPosition.column > column);
      if (rightCandidates.length) {
        return rightCandidates[0];
      }
      return resolvedOptions.wrapHorizontal ? sameRow[0] : null;
    }

    const candidates = ordered.filter((item) =>
      direction === 'down'
        ? item.gridPosition.row > row
        : item.gridPosition.row < row
    );

    if (!candidates.length) {
      return null;
    }

    const sameColumn = candidates
      .filter((item) => item.gridPosition.column === column)
      .sort((a, b) =>
        direction === 'down'
          ? a.gridPosition.row - b.gridPosition.row
          : b.gridPosition.row - a.gridPosition.row
      );

    if (sameColumn.length) {
      return sameColumn[0];
    }

    const sortedByDistance = candidates
      .map((item) => ({
        item,
        rowDelta: Math.abs(item.gridPosition.row - row),
        columnDelta: Math.abs(item.gridPosition.column - column)
      }))
      .sort((a, b) => {
        if (a.rowDelta === b.rowDelta) {
          return a.columnDelta - b.columnDelta;
        }
        return a.rowDelta - b.rowDelta;
      });

    return sortedByDistance[0]?.item ?? null;
  }

  function select(): FocusSnapshot | null {
    const current = getInternalCurrent();
    if (!current || !isFocusable(current)) return null;

    const snapshot = toSnapshot(current);
    current.onSelect?.(snapshot);
    return snapshot;
  }

  function getCurrent(): FocusSnapshot | null {
    const current = getInternalCurrent();
    return current ? toSnapshot(current) : null;
  }

  return {
    register,
    unregister,
    prune,
    focus,
    move,
    select,
    clearFocus,
    reset,
    getCurrent,
    subscribe
  };
}
