<script lang="ts">
  import { settingsStore, resetSettings, updateGamepadBinding } from '$stores';
  import type { GamepadConfig } from '$stores/settings';

  function toggleTheme() {
    settingsStore.update((value) => ({
      ...value,
      theme: value.theme === 'arcade-dark' ? 'arcade-light' : 'arcade-dark'
    }));
  }

  function toggleAudio() {
    settingsStore.update((value) => ({ ...value, audioEnabled: !value.audioEnabled }));
  }

  function toggleAnimations() {
    settingsStore.update((value) => ({ ...value, animationsEnabled: !value.animationsEnabled }));
  }

  $: gamepadEntries = Object.entries($settingsStore.gamepadConfig) as [keyof GamepadConfig, string][];

</script>

<section class="settings-panel">
  <h1>Portal Settings</h1>

  <div class="setting-row">
    <span>Theme</span>
    <button type="button" on:click={toggleTheme}>{$settingsStore.theme}</button>
  </div>

  <div class="setting-row">
    <span>Audio</span>
    <button type="button" on:click={toggleAudio}>{$settingsStore.audioEnabled ? 'Enabled' : 'Muted'}</button>
  </div>

  <div class="setting-row">
    <span>Animations</span>
    <button type="button" on:click={toggleAnimations}>{$settingsStore.animationsEnabled ? 'Enabled' : 'Reduced'}</button>
  </div>

  <h2>Gamepad Mapping</h2>
  <div class="gamepad-grid">
    {#each gamepadEntries as [action, binding]}
      <div class="mapping-row">
        <span class="mapping-action">{action}</span>
        <input
          class="mapping-input"
          type="text"
          value={binding}
          on:change={(event) => updateGamepadBinding(action, event.currentTarget.value)}
        />
      </div>
    {/each}
  </div>

  <button class="reset-button" type="button" on:click={resetSettings}>Reset to defaults</button>
</section>

<style>
  .settings-panel {
    padding: var(--space-8);
    display: grid;
    gap: var(--space-6);
    max-width: 720px;
  }

  .setting-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .setting-row button,
  .reset-button {
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-full);
    border: 1px solid rgba(255, 255, 255, 0.3);
    background: transparent;
    color: inherit;
    cursor: pointer;
  }

  .gamepad-grid {
    display: grid;
    gap: var(--space-3);
  }

  .mapping-row {
    display: flex;
    gap: var(--space-3);
    align-items: center;
  }

  .mapping-action {
    width: 120px;
    text-transform: uppercase;
    font-size: var(--text-xs);
  }

  .mapping-input {
    flex: 1;
    padding: var(--space-2);
    border-radius: var(--radius-md);
    border: 1px solid rgba(255, 255, 255, 0.2);
    background: rgba(0, 0, 0, 0.35);
    color: inherit;
  }

  .reset-button {
    justify-self: flex-start;
  }
</style>
