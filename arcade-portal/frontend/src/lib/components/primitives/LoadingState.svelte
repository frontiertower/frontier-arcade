<script lang="ts">
  export let type: 'spinner' | 'pulse' | 'dots' | 'skeleton' = 'spinner';
  export let size: 'sm' | 'md' | 'lg' = 'md';
  export let text: string = '';
  export let fullScreen: boolean = false;

  $: sizeClass = `loading-${size}`;
</script>

{#if fullScreen}
  <div class="loading-fullscreen" role="status" aria-live="polite" aria-label={text || 'Loading'}>
    <div class="loading-content">
      <div class="loading-{type} {sizeClass}">
        {#if type === 'spinner'}
          <div class="spinner"></div>
        {:else if type === 'pulse'}
          <div class="pulse"></div>
        {:else if type === 'dots'}
          <div class="dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
        {:else if type === 'skeleton'}
          <div class="skeleton-lines">
            <div class="skeleton-line"></div>
            <div class="skeleton-line"></div>
            <div class="skeleton-line short"></div>
          </div>
        {/if}
      </div>
      {#if text}
        <p class="loading-text">{text}</p>
      {/if}
    </div>
  </div>
{:else}
  <div class="loading-{type} {sizeClass}" role="status" aria-live="polite" aria-label={text || 'Loading'}>
    {#if type === 'spinner'}
      <div class="spinner"></div>
    {:else if type === 'pulse'}
      <div class="pulse"></div>
    {:else if type === 'dots'}
      <div class="dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
    {:else if type === 'skeleton'}
      <div class="skeleton-lines">
        <div class="skeleton-line"></div>
        <div class="skeleton-line"></div>
        <div class="skeleton-line short"></div>
      </div>
    {/if}
    {#if text}
      <p class="loading-text">{text}</p>
    {/if}
  </div>
{/if}

<style>
  /* Full screen loading overlay */
  .loading-fullscreen {
    position: fixed;
    inset: 0;
    z-index: var(--z-modal);
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.8);
    backdrop-filter: blur(10px);
  }

  .loading-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-4);
  }

  /* Loading text */
  .loading-text {
    margin: 0;
    margin-top: var(--space-4);
    font-size: var(--text-base);
    color: var(--color-frontier-400);
    font-family: var(--font-mono);
    font-weight: var(--font-medium);
    text-align: center;
  }

  /* Size variants */
  .loading-sm {
    width: 24px;
    height: 24px;
  }

  .loading-md {
    width: 48px;
    height: 48px;
  }

  .loading-lg {
    width: 72px;
    height: 72px;
  }

  /* Spinner loader */
  .spinner {
    width: 100%;
    height: 100%;
    border: 3px solid rgba(139, 92, 246, 0.2);
    border-top-color: var(--color-frontier-500);
    border-radius: 50%;
    animation: loading-spinner 1s linear infinite;
  }

  @keyframes loading-spinner {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  /* Pulse loader */
  .pulse {
    width: 100%;
    height: 100%;
    background: var(--color-frontier-500);
    border-radius: 50%;
    animation: loading-pulse 1.5s ease-in-out infinite;
    box-shadow: 0 0 20px var(--color-frontier-500);
  }

  @keyframes loading-pulse {
    0%, 100% {
      opacity: 1;
      transform: scale(0.9);
    }
    50% {
      opacity: 0.5;
      transform: scale(1.1);
    }
  }

  /* Dots loader */
  .dots {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    height: 100%;
  }

  .dots span {
    width: 12px;
    height: 12px;
    background: var(--color-frontier-500);
    border-radius: 50%;
    animation: loading-dots 1.4s ease-in-out infinite;
  }

  .dots span:nth-child(1) {
    animation-delay: 0s;
  }

  .dots span:nth-child(2) {
    animation-delay: 0.2s;
  }

  .dots span:nth-child(3) {
    animation-delay: 0.4s;
  }

  @keyframes loading-dots {
    0%, 80%, 100% {
      opacity: 0.3;
      transform: scale(0.8);
    }
    40% {
      opacity: 1;
      transform: scale(1.2);
    }
  }

  /* Skeleton loader */
  .skeleton-lines {
    width: 200px;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .skeleton-line {
    height: 16px;
    background: linear-gradient(
      90deg,
      var(--surface-2) 25%,
      var(--surface-3) 50%,
      var(--surface-2) 75%
    );
    background-size: 200% 100%;
    border-radius: var(--radius-md);
    animation: skeleton-shimmer 1.5s ease-in-out infinite;
  }

  .skeleton-line.short {
    width: 60%;
  }

  @keyframes skeleton-shimmer {
    0% {
      background-position: -200% center;
    }
    100% {
      background-position: 200% center;
    }
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    .spinner,
    .pulse,
    .dots span,
    .skeleton-line {
      animation: none;
    }

    .pulse {
      opacity: 0.7;
    }

    .dots span {
      opacity: 0.5;
    }
  }
</style>
