<script lang="ts">
  import { createEventDispatcher, onMount, onDestroy } from 'svelte';
  import Icon from './Icon.svelte';

  const body = typeof document !== 'undefined' ? document.body : null;

  export let open = false;
  export let title: string | null = null;
  export let ariaLabel: string | null = null;
  export let dismissible = true;

  const dispatch = createEventDispatcher<{ close: void }>();

  let previouslyFocused: HTMLElement | null = null;
  let dialogElement: HTMLDivElement | null = null;

  function close() {
    if (!dismissible) return;
    dispatch('close');
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && dismissible) {
      event.preventDefault();
      close();
    }
  }

  function trapFocus(event: FocusEvent) {
    if (!dialogElement || !open) return;
    if (!dialogElement.contains(event.target as Node)) {
      event.stopPropagation();
      const focusable = dialogElement.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length) {
        focusable[0].focus();
      } else {
        dialogElement.focus();
      }
    }
  }

  onMount(() => {
    if (!body) return;
    previouslyFocused = document.activeElement as HTMLElement;
    body.addEventListener('focus', trapFocus, true);
  });

  onDestroy(() => {
    if (!body) return;
    body.removeEventListener('focus', trapFocus, true);
    previouslyFocused?.focus();
  });
</script>

{#if open}
  <div class="modal-backdrop" role="presentation" on:click={() => dismissible && close()}>
    <div
      class="modal-dialog"
      bind:this={dialogElement}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={title ? 'modal-title' : undefined}
      tabindex="-1"
      on:keydown={onKeydown}
    >
      <header class="modal-header">
        {#if title}
          <h2 id="modal-title">{title}</h2>
        {/if}
        {#if dismissible}
          <button class="modal-close" on:click={close} aria-label="Close modal">
            <Icon name="close" size={20} />
          </button>
        {/if}
      </header>
      <div class="modal-content">
        <slot />
      </div>
      <footer class="modal-footer">
        <slot name="footer" />
      </footer>
    </div>
  </div>
{/if}

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(10, 10, 10, 0.75);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: var(--z-modal);
    animation: fade-in 0.2s var(--ease-out);
  }

  .modal-dialog {
    min-width: 280px;
    max-width: 520px;
    background: linear-gradient(135deg, rgba(26, 26, 40, 0.9), rgba(10, 10, 20, 0.95));
    border-radius: var(--radius-2xl);
    border: 1px solid rgba(139, 92, 246, 0.35);
    box-shadow: var(--shadow-2xl);
    padding: var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    color: white;
    outline: none;
    transform-origin: center;
    animation: modal-pop 0.25s var(--ease-out);
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-3);
  }

  .modal-header h2 {
    margin: 0;
    font-size: var(--text-2xl);
  }

  .modal-close {
    border: none;
    background: transparent;
    color: inherit;
    cursor: pointer;
    padding: var(--space-2);
    border-radius: var(--radius-full);
  }

  .modal-close:hover {
    background: rgba(139, 92, 246, 0.15);
  }

  .modal-content {
    font-size: var(--text-base);
    line-height: var(--leading-normal);
    color: rgba(255, 255, 255, 0.8);
  }

  .modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-3);
  }

  @keyframes fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes modal-pop {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
</style>
