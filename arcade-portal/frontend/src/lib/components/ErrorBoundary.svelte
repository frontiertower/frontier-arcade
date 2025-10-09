<script lang="ts">
/**
 * Error Boundary Component
 *
 * Catches and handles component errors gracefully.
 */

import { onMount } from 'svelte';

interface Props {
  /**
   * Fallback UI to show on error
   */
  fallback?: boolean;
  /**
   * Custom error handler
   */
  onError?: (error: Error) => void;
  /**
   * Children content
   */
  children: import('svelte').Snippet;
}

let { fallback = true, onError, children }: Props = $props();

let hasError = $state(false);
let error = $state<Error | null>(null);

onMount(() => {
  // Set up global error handler for this component's scope
  const handleError = (event: ErrorEvent) => {
    hasError = true;
    error = event.error;

    if (onError) {
      onError(event.error);
    } else {
      console.error('ErrorBoundary caught error:', event.error);
    }

    // Prevent default error handling
    event.preventDefault();
  };

  window.addEventListener('error', handleError);

  return () => {
    window.removeEventListener('error', handleError);
  };
});

function resetError() {
  hasError = false;
  error = null;
}
</script>

{#if hasError && fallback}
  <div class="error-boundary">
    <div class="error-content">
      <h2>⚠️ Something went wrong</h2>
      <p>An unexpected error occurred. Please try again.</p>

      {#if error}
        <details class="error-details">
          <summary>Error details</summary>
          <pre>{error.message}\n{error.stack}</pre>
        </details>
      {/if}

      <button onclick={resetError} class="retry-button">
        Try Again
      </button>
    </div>
  </div>
{:else if !hasError}
  {@render children()}
{/if}

<style>
  .error-boundary {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 400px;
    padding: 2rem;
  }

  .error-content {
    max-width: 600px;
    text-align: center;
    padding: 2rem;
    background: var(--color-surface);
    border: 2px solid var(--color-error, #ff4444);
    border-radius: 8px;
  }

  .error-content h2 {
    color: var(--color-error, #ff4444);
    margin-bottom: 1rem;
  }

  .error-content p {
    color: var(--color-text-secondary, #888);
    margin-bottom: 1.5rem;
  }

  .error-details {
    text-align: left;
    margin: 1.5rem 0;
    padding: 1rem;
    background: var(--color-background, #1a1a1a);
    border-radius: 4px;
  }

  .error-details summary {
    cursor: pointer;
    color: var(--color-text-secondary, #888);
    margin-bottom: 0.5rem;
  }

  .error-details pre {
    font-size: 0.85rem;
    overflow-x: auto;
    color: var(--color-error, #ff4444);
  }

  .retry-button {
    padding: 0.75rem 1.5rem;
    background: var(--color-primary, #00d4ff);
    color: var(--color-background, #000);
    border: none;
    border-radius: 4px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }

  .retry-button:hover {
    background: var(--color-primary-bright, #00e5ff);
    transform: translateY(-2px);
  }
</style>
