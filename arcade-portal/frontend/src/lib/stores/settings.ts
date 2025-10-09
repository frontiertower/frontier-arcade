import { browser } from '$app/environment';
import { writable } from 'svelte/store';

export interface GamepadConfig {
  up: string;
  down: string;
  left: string;
  right: string;
  primary: string;
  secondary: string;
  start: string;
  back: string;
}

export interface SettingsState {
  theme: 'arcade-dark' | 'arcade-light';
  audioEnabled: boolean;
  animationsEnabled: boolean;
  gamepadConfig: GamepadConfig;
}

const STORAGE_KEY = 'frontier-arcade-settings';

const defaultSettings: SettingsState = {
  theme: 'arcade-dark',
  audioEnabled: true,
  animationsEnabled: true,
  gamepadConfig: {
    up: 'dpad_up',
    down: 'dpad_down',
    left: 'dpad_left',
    right: 'dpad_right',
    primary: 'button_a',
    secondary: 'button_b',
    start: 'button_start',
    back: 'button_back'
  }
};

function loadFromStorage(): SettingsState {
  if (!browser) return defaultSettings;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSettings;
    const parsed = JSON.parse(raw) as Partial<SettingsState>;
    return {
      ...defaultSettings,
      ...parsed,
      gamepadConfig: {
        ...defaultSettings.gamepadConfig,
        ...(parsed.gamepadConfig ?? {})
      }
    };
  } catch (error) {
    console.warn('[settings] failed to parse local storage', error);
    return defaultSettings;
  }
}

const store = writable<SettingsState>(loadFromStorage());

store.subscribe((value) => {
  if (!browser) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
});

export const settingsStore = {
  subscribe: store.subscribe,
  set: store.set,
  update: store.update
};

export function resetSettings(): void {
  store.set(defaultSettings);
}

export function updateGamepadBinding(action: keyof GamepadConfig, value: string): void {
  store.update((settings) => ({
    ...settings,
    gamepadConfig: {
      ...settings.gamepadConfig,
      [action]: value
    }
  }));
}

export { defaultSettings as defaultSettingsState };
