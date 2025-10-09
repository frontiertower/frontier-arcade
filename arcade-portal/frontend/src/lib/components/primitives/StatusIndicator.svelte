<script lang="ts">
  export let status: 'online' | 'playing' | 'error' | 'loading' | 'offline' = 'online';
  export let label: string = '';
  export let showIcon: boolean = true;
  export let showLabel: boolean = true;
  export let size: 'sm' | 'md' | 'lg' = 'md';
  export let pulse: boolean = true;

  const statusIcons = {
    online: '●',
    playing: '▶',
    error: '✕',
    loading: '◌',
    offline: '○'
  };

  const statusLabels = {
    online: 'Online',
    playing: 'Playing',
    error: 'Error',
    loading: 'Loading',
    offline: 'Offline'
  };

  $: iconSymbol = statusIcons[status];
  $: displayLabel = label || statusLabels[status];
  $: sizeClass = `status-indicator-${size}`;
</script>

<div
  class="status-indicator status-{status} {sizeClass}"
  class:pulse
  role="status"
  aria-label={displayLabel}
>
  {#if showIcon}
    <span class="status-icon" aria-hidden="true">
      {iconSymbol}
    </span>
  {/if}
  {#if showLabel}
    <span class="status-label">{displayLabel}</span>
  {/if}
</div>

<style>
  .status-indicator {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-full);
    font-size: var(--text-sm);
    font-weight: var(--font-medium);
    line-height: 1;
    transition: all var(--transition-normal) var(--ease-out);
  }

  /* Size variants */
  .status-indicator-sm {
    padding: var(--space-1) var(--space-2);
    font-size: var(--text-xs);
    gap: var(--space-1);
  }

  .status-indicator-md {
    padding: var(--space-2) var(--space-3);
    font-size: var(--text-sm);
    gap: var(--space-2);
  }

  .status-indicator-lg {
    padding: var(--space-3) var(--space-4);
    font-size: var(--text-base);
    gap: var(--space-3);
  }

  .status-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }

  .status-label {
    line-height: 1;
  }

  /* Status-specific styles */
  .status-online {
    background: rgba(0, 255, 0, 0.1);
    color: var(--color-neon-green);
    border: 1px solid var(--color-neon-green);
  }

  .status-online .status-icon {
    color: var(--color-neon-green);
    filter: drop-shadow(0 0 4px var(--color-neon-green));
  }

  .status-playing {
    background: rgba(0, 255, 255, 0.1);
    color: var(--color-neon-blue);
    border: 1px solid var(--color-neon-blue);
  }

  .status-playing .status-icon {
    color: var(--color-neon-blue);
    filter: drop-shadow(0 0 4px var(--color-neon-blue));
    animation: status-pulse 1s ease-in-out infinite;
  }

  .status-error {
    background: rgba(255, 68, 68, 0.1);
    color: var(--color-error);
    border: 1px solid var(--color-error);
  }

  .status-error .status-icon {
    color: var(--color-error);
    filter: drop-shadow(0 0 4px var(--color-error));
  }

  .status-loading {
    background: rgba(139, 92, 246, 0.1);
    color: var(--color-frontier-400);
    border: 1px solid var(--color-frontier-500);
  }

  .status-loading .status-icon {
    color: var(--color-frontier-400);
    animation: loading-spinner 1s linear infinite;
  }

  .status-offline {
    background: rgba(102, 102, 102, 0.1);
    color: var(--muted-foreground);
    border: 1px solid var(--border);
  }

  /* Pulse animation for status indicator */
  .status-indicator.pulse {
    animation: status-pulse 2s ease-in-out infinite;
  }

  @keyframes status-pulse {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.7;
    }
  }

  @keyframes loading-spinner {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  /* High contrast mode */
  @media (prefers-contrast: high) {
    .status-indicator {
      border-width: 2px;
    }
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    .status-indicator.pulse,
    .status-loading .status-icon {
      animation: none;
    }
  }
</style>
