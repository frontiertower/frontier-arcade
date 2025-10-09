<script lang="ts">
  import type { GamepadConnectionState } from '$lib/gamepad/gamepad-manager';

  export let state: GamepadConnectionState = {
    connected: 0,
    lastEvent: null,
    timestamp: Date.now()
  };

  const formatPlural = (count: number, singular: string, plural: string) =>
    `${count} ${count === 1 ? singular : plural}`;

  $: statusText =
    state.connected > 0
      ? `${formatPlural(state.connected, 'controller', 'controllers')} connected`
      : 'No controllers detected';
  $: statusClass = state.connected > 0 ? 'connected' : 'disconnected';
  $: recentEvent = state.lastEvent === 'connected' ? 'Controller ready' : state.lastEvent === 'disconnected' ? 'Controller removed' : '';
</script>

<div class={`gamepad-status ${statusClass}`} aria-live="polite">
  <span class="status-dot" aria-hidden="true"></span>
  <span class="status-text">{statusText}</span>
  {#if recentEvent}
    <span class="status-event">{recentEvent}</span>
  {/if}
</div>

<style>
  .gamepad-status {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-full);
    font-size: var(--text-xs);
    letter-spacing: 0.05em;
    text-transform: uppercase;
    border: 1px solid rgba(255, 255, 255, 0.12);
    background: rgba(10, 10, 10, 0.6);
    box-shadow: var(--shadow-sm);
  }

  .gamepad-status.connected {
    border-color: rgba(57, 255, 20, 0.35);
    background: rgba(57, 255, 20, 0.12);
    color: var(--color-neon-green);
  }

  .gamepad-status.disconnected {
    border-color: rgba(148, 163, 184, 0.35);
    color: rgba(226, 232, 240, 0.8);
  }

  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentColor;
    display: inline-block;
  }

  .status-event {
    color: rgba(255, 255, 255, 0.7);
  }
</style>
