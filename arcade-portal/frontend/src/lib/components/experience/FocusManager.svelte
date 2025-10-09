<script lang="ts">
  import { setContext, onDestroy } from 'svelte';
  import { createFocusManager, type FocusManager, type FocusManagerOptions } from './focus-manager';

  export const focusManagerKey = Symbol('focus-manager');

  export let options: FocusManagerOptions = {};

  const manager: FocusManager = createFocusManager(options);
  setContext<FocusManager>(focusManagerKey, manager);

  onDestroy(() => {
    manager.reset();
  });

  export { manager as focusManager };
</script>

<slot />
