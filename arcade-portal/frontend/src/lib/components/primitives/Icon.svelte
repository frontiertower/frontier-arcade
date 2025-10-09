<script lang="ts">
  const ICONS: Record<string, string> = {
    controller:
      'M4 9c0-2.761 2.239-5 5-5h6c2.761 0 5 2.239 5 5v4c0 1.657-1.343 3-3 3h-1l-2 4h-4l-2-4H9c-1.657 0-3-1.343-3-3V9zm5.5 2.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm9-1a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-2 2.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
    warning:
      'M12 2 2 20h20L12 2zm0 13a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-1-7h2v5h-2V8z',
    info:
      'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a1.5 1.5 0 0 1 0 3 1.5 1.5 0 0 1 0-3zm2 11h-4v-2h1v-3h-1v-2h3v5h1v2z',
    close:
      'M6.225 4.811 4.811 6.225 9.586 11l-4.775 4.775 1.414 1.414L11 12.414l4.775 4.775 1.414-1.414L12.414 11l4.775-4.775-1.414-1.414L11 9.586 6.225 4.811z',
    check:
      'M10 15.172 5.828 11 4.414 12.414 10 18l12-12-1.414-1.414z'
  };

  export let name: keyof typeof ICONS = 'info';
  export let size = 24;
  export let title: string | null = null;
</script>

<svg
  class="icon"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  role={title ? 'img' : 'presentation'}
  aria-hidden={title ? undefined : 'true'}
>
  {#if title}
    <title>{title}</title>
  {/if}
  <path d={ICONS[name] ?? ICONS.info} />
</svg>

<style>
  .icon {
    display: inline-block;
    fill: currentColor;
  }
</style>
