# 🎨 Frontier Arcade Portal Design System

**Version:** 1.0  
**Last Updated:** October 2025  
**Status:** Draft

---

## Overview

The Frontier Arcade Portal design system provides a comprehensive visual language and component library specifically designed for arcade cabinet interfaces. Built on Frontier Tower's established brand guidelines, this system extends the brand for full-screen, controller-based gaming experiences.

### Design Principles

1. **Arcade-First**: Every component optimized for gamepad navigation and distance viewing
2. **High Contrast**: Designed for dark arcade environments with ambient lighting
3. **Immediate Feedback**: Visual responses to every user interaction
4. **Consistent Brand**: Extends Frontier Tower's visual identity seamlessly
5. **Performance-Driven**: 60fps animations and smooth transitions

---

## Brand Foundation

### Color System

#### Primary Frontier Colors
```css
/* Inherited from Frontier Tower projects */
--color-frontier-50: #f5f3ff;
--color-frontier-100: #ede9fe;
--color-frontier-200: #ddd6fe;
--color-frontier-300: #c4b5fd;
--color-frontier-400: #a78bfa;
--color-frontier-500: #8b5cf6;
--color-frontier-600: #6B46C1;  /* Primary brand color */
--color-frontier-700: #5a3aa8;
--color-frontier-800: #4c1d95;
--color-frontier-900: #3c1a78;
--color-frontier-950: #2e1065;
```

#### Arcade-Specific Extensions
```css
/* Neon accent colors for arcade atmosphere */
--color-neon-blue: #00ffff;
--color-neon-pink: #ff00ff;
--color-neon-green: #00ff00;
--color-electric-orange: #ff8c00;
--color-cyber-yellow: #ffff00;

/* Glow effects */
--glow-primary: 0 0 20px var(--color-frontier-500);
--glow-neon-blue: 0 0 20px var(--color-neon-blue);
--glow-neon-pink: 0 0 20px var(--color-neon-pink);
--glow-success: 0 0 20px var(--color-neon-green);
--glow-warning: 0 0 20px var(--color-electric-orange);

/* Arcade surface hierarchy - Dark theme base */
--surface-arcade-0: #0a0a0a;     /* Deep background */
--surface-arcade-1: #1a1a1a;     /* Card backgrounds */
--surface-arcade-2: #2a2a2a;     /* Elevated elements */
--surface-arcade-3: #3a3a3a;     /* Interactive hover states */
```

#### Semantic Colors
```css
/* Status indicators with neon variants */
--color-success: var(--color-neon-green);
--color-warning: var(--color-electric-orange);
--color-error: #ff4444;
--color-info: var(--color-neon-blue);

/* Game-specific colors */
--color-playing: var(--color-neon-green);
--color-available: var(--color-frontier-500);
--color-unavailable: #666666;
--color-loading: var(--color-neon-blue);
```

### Typography

#### Font Families
```css
/* Primary: Clean, readable system fonts */
--font-primary: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', system-ui, sans-serif;

/* Display: Bold, geometric fonts for headings */
--font-display: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;

/* Monospace: For technical info and codes */
--font-mono: 'SF Mono', 'Monaco', 'Consolas', 'Roboto Mono', monospace;
```

#### Type Scale - Arcade Optimized
```css
/* Larger scale for distance viewing */
--text-xs: 0.875rem;    /* 14px - Small labels */
--text-sm: 1rem;        /* 16px - Body text minimum */
--text-base: 1.125rem;  /* 18px - Body text */
--text-lg: 1.25rem;     /* 20px - Subheadings */
--text-xl: 1.5rem;      /* 24px - Card titles */
--text-2xl: 1.875rem;   /* 30px - Section headers */
--text-3xl: 2.25rem;    /* 36px - Page titles */
--text-4xl: 3rem;       /* 48px - Hero text */
--text-5xl: 3.75rem;    /* 60px - Game titles */
--text-6xl: 4.5rem;     /* 72px - Portal branding */

/* Line heights for readability */
--leading-tight: 1.25;
--leading-normal: 1.5;
--leading-relaxed: 1.75;
```

#### Font Weights
```css
--font-light: 300;
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
--font-black: 900;
```

### Spacing System

#### Spacing Scale
```css
/* 4px base unit system */
--space-0: 0;
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-5: 1.25rem;   /* 20px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-10: 2.5rem;   /* 40px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
--space-20: 5rem;     /* 80px */
--space-24: 6rem;     /* 96px */
--space-32: 8rem;     /* 128px */
--space-40: 10rem;    /* 160px */
--space-48: 12rem;    /* 192px */
--space-64: 16rem;    /* 256px */
```

#### Layout Spacing
```css
/* Container and section spacing */
--container-padding: var(--space-6);
--section-spacing: var(--space-24);
--card-padding: var(--space-8);
--component-gap: var(--space-6);

/* Arcade-specific spacing */
--game-card-gap: var(--space-8);
--focus-border-width: 4px;
--selection-padding: var(--space-4);
```

### Elevation & Shadows

#### Shadow System
```css
/* Subtle depth for cards */
--shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.3);
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.4);
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.5);
--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.6);

/* Neon glow shadows */
--shadow-glow-primary: var(--glow-primary);
--shadow-glow-success: var(--glow-success);
--shadow-glow-warning: var(--glow-warning);
--shadow-glow-error: 0 0 20px #ff4444;
```

#### Border Radius
```css
--radius-sm: 0.25rem;   /* 4px */
--radius-md: 0.5rem;    /* 8px */
--radius-lg: 0.75rem;   /* 12px */
--radius-xl: 1rem;      /* 16px */
--radius-2xl: 1.5rem;   /* 24px */
--radius-full: 9999px;  /* Fully rounded */

/* Arcade-specific radius */
--radius-game-card: var(--radius-xl);
--radius-button: var(--radius-lg);
--radius-focus: var(--radius-md);
```

---

## Component Architecture

### Library Structure
- **Design Tokens** live in `frontend/src/lib/design-system/tokens.css` (approved V1).
- **Primitive Styles** (buttons, cards, status UI) live in `components.css`.
- **Portal Theme** overrides sit in `arcade-theme.css`.
- **Interactive Components** (Svelte) will live under `frontend/src/lib/components/`.

### Component Layers
- **Primitives**: Buttons, badges, status indicators, typography utilities.
- **Composed UI**: `GameCard`, `NavigationGrid`, `Modal`, `HeroPanel`.
- **Experience Managers**: `FocusManager`, `InputHints`, `AnimationOrchestrator`.
- **Screens**: Portal shell, admin dashboard, configuration flows.
- **Design Patterns**: Repository, Service Layer, Cache Strategy, Observer/EventBus, Factory Pattern, State Management Store.

### Naming & API Conventions
- Svelte component filenames use `PascalCase.svelte`.
- Exported props favor explicit booleans (`focused`, `disabled`, `status`).
- Fire events with `createEventDispatcher`, using verbs (`launch`, `focus`, `dismiss`).
- All components expose `data-focus-id` for focus manager and `aria` attributes for accessibility.

### File Layout (Draft)
```
src/lib/
├── components/
│   ├── primitives/
│   │   ├── Button.svelte
│   │   ├── StatusIndicator.svelte
│   │   └── ControlHint.svelte
│   ├── experience/
│   │   ├── FocusManager.svelte
│   │   ├── GamepadPrompt.svelte
│   │   └── AnimationLayer.svelte
│   ├── portal/
│   │   ├── GameCard.svelte
│   │   ├── NavigationGrid.svelte
│   │   └── PortalShell.svelte
│   └── overlays/
│       ├── Modal.svelte
│       └── Toast.svelte
└── patterns/
    ├── cache/          # Cache Strategy Pattern
    ├── repository/     # Repository Pattern
    ├── service/        # Service Layer with DI
    ├── events/         # Observer/Event Bus Pattern
    ├── factory/        # Factory Pattern for Game Launchers
    ├── store/          # State Management Store Pattern
    └── index.ts
```

---

## Gamepad Navigation & Focus Management

### Interaction Principles
- All interactive elements respond to D-pad/left stick, with keyboard arrows as fallback.
- Focus is visible, high-contrast, and never hidden behind animation.
- Inputs debounce at 120–150 ms to prevent overshooting.
- Horizontal navigation wraps; vertical navigation clamps unless explicitly mapped.

### Focus Manager Responsibilities
- Maintain registered focusable items with metadata (row, column, priority).
- Emit events: `focus-changed`, `focus-invalid`, `selection`.
- Support manual focus override for modals/dropdowns.
- Provide `focusNext(direction)` consumed by GamepadManager and keyboard handlers.

### Registration Contract
```ts
interface FocusableItem {
  id: string;
  element: HTMLElement;
  gridPosition: { row: number; column: number };
  status?: 'default' | 'disabled' | 'busy';
  onSelect?: () => void;
}
```

### Navigation Flow
1. Controller input triggers `GamepadManager` → direction event.
2. `FocusManager` resolves next focusable item.
3. Target component receives `focusin`, applies `.focused` class, plays focus sound.
4. `Enter`/`A` triggers `onSelect`, optionally transitions to launching state.
5. `B`/`Escape` delegates to parent context (exit modals or open overlay).

### Accessibility Considerations
- Maintain native tab order alignment with focus graph.
- Provide `aria-live="polite"` announcements for page-level focus changes.
- Ensure `focus-ring` respects reduced motion preference (no aggressive pulses).

---

## Animation & Motion Guidelines

### Motion Goals
- Communicate state changes (focus, selection, loading) quickly.
- Reinforce Frontier neon aesthetic with subtle glows.
- Sustain 60 fps on Raspberry Pi; prefer CSS transforms over layout-changing properties.

### Core Timings
- **Focus snap**: 120 ms (`var(--transition-focus)`).
- **Button press**: 80 ms press-in, 120 ms release.
- **Card hover/focus glow**: 2 s looping neon pulse capped at opacity 0.25.
- **Launch transition**: 500–700 ms scale + blur with easing `cubic-bezier(0.25, 0.46, 0.45, 0.94)`.

### Motion Tokens
```css
:root {
  --motion-focus-duration: 0.12s;
  --motion-focus-ease: cubic-bezier(0.4, 0, 0.2, 1);
  --motion-launch-duration: 0.6s;
  --motion-launch-ease: cubic-bezier(0.25, 0.46, 0.45, 0.94);
  --motion-pulse-duration: 2s;
}
```

### Reduced Motion
- Respect `prefers-reduced-motion: reduce` by disabling continuous pulses, substituting static outlines.
- Provide instant transitions for critical flows (exit modals, error banners).

### Audio Sync
- Focus change plays soft blip (≤ 120 ms).
- Selection triggers deeper chime aligned with launch animation start.
- Error states accompanied by quick double buzz.

---

## Components

### GameCard Component

#### Visual Design
- **Dimensions**: 320px × 240px minimum, scalable
- **Background**: Dark gradient with game screenshot/video
- **Border**: 4px solid transparent, changes to neon on focus
- **Content**: Game title, player count, control indicators
- **States**: Available, Playing, Unavailable, Loading

#### Focus States
```css
.game-card {
  transition: all 0.2s ease-out;
  border: 4px solid transparent;
  background: var(--surface-arcade-1);
}

.game-card:focus,
.game-card.focused {
  border-color: var(--color-frontier-500);
  box-shadow: var(--shadow-glow-primary);
  transform: scale(1.05);
}

.game-card.playing {
  border-color: var(--color-neon-green);
  box-shadow: var(--glow-success);
}
```

#### Content Structure
```html
<div class="game-card">
  <div class="game-preview">
    <!-- Screenshot/video background -->
  </div>
  <div class="game-info">
    <h3 class="game-title">Game Name</h3>
    <div class="game-meta">
      <span class="player-count">1-2 Players</span>
      <div class="control-indicators">
        <span class="control-joystick">🕹️</span>
        <span class="control-buttons">🔘</span>
      </div>
    </div>
  </div>
  <div class="game-status">
    <!-- Available/Playing/Loading indicator -->
  </div>
</div>
```

### Navigation Grid

#### Layout System
- **Grid**: CSS Grid with consistent gaps
- **Responsive**: 2-6 columns based on screen size
- **Focus Management**: Clear navigation paths
- **Wraparound**: Edges connect for intuitive gamepad navigation

```css
.navigation-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: var(--game-card-gap);
  padding: var(--container-padding);
}

@media (min-width: 768px) {
  .navigation-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 1200px) {
  .navigation-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (min-width: 1920px) {
  .navigation-grid {
    grid-template-columns: repeat(5, 1fr);
  }
}
```

### Button System

#### Primary Buttons
```css
.btn-primary {
  background: linear-gradient(135deg, var(--color-frontier-600), var(--color-frontier-700));
  color: white;
  border: 2px solid transparent;
  border-radius: var(--radius-button);
  padding: var(--space-4) var(--space-8);
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  transition: all 0.2s ease-out;
  min-height: 44px;
  min-width: 120px;
}

.btn-primary:hover,
.btn-primary:focus {
  border-color: var(--color-frontier-300);
  box-shadow: var(--shadow-glow-primary);
  transform: translateY(-2px);
}
```

#### Secondary Buttons
```css
.btn-secondary {
  background: var(--surface-arcade-2);
  color: white;
  border: 2px solid var(--color-frontier-600);
  border-radius: var(--radius-button);
  padding: var(--space-4) var(--space-8);
  font-size: var(--text-lg);
  font-weight: var(--font-medium);
  transition: all 0.2s ease-out;
}

.btn-secondary:hover,
.btn-secondary:focus {
  background: var(--color-frontier-600);
  box-shadow: var(--shadow-glow-primary);
}
```

#### Neon Accent Buttons
```css
.btn-neon {
  background: transparent;
  color: var(--color-neon-blue);
  border: 2px solid var(--color-neon-blue);
  border-radius: var(--radius-button);
  padding: var(--space-4) var(--space-8);
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  transition: all 0.2s ease-out;
  text-shadow: 0 0 10px var(--color-neon-blue);
}

.btn-neon:hover,
.btn-neon:focus {
  background: rgba(0, 255, 255, 0.1);
  box-shadow: var(--glow-neon-blue);
  text-shadow: 0 0 20px var(--color-neon-blue);
}
```

### Status Indicators

#### Health Status
```css
.status-indicator {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
}

.status-online {
  background: rgba(0, 255, 0, 0.2);
  color: var(--color-neon-green);
  border: 1px solid var(--color-neon-green);
}

.status-playing {
  background: rgba(139, 92, 246, 0.2);
  color: var(--color-frontier-400);
  border: 1px solid var(--color-frontier-400);
}

.status-error {
  background: rgba(255, 68, 68, 0.2);
  color: #ff4444;
  border: 1px solid #ff4444;
}
```

### Loading States

#### Animated Elements
```css
@keyframes neon-pulse {
  0%, 100% {
    opacity: 1;
    text-shadow: 0 0 10px currentColor;
  }
  50% {
    opacity: 0.7;
    text-shadow: 0 0 20px currentColor, 0 0 30px currentColor;
  }
}

.loading-text {
  animation: neon-pulse 2s ease-in-out infinite;
}

@keyframes shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

.loading-skeleton {
  background: linear-gradient(
    90deg,
    var(--surface-arcade-1) 0%,
    var(--surface-arcade-2) 50%,
    var(--surface-arcade-1) 100%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s ease-in-out infinite;
  border-radius: var(--radius-md);
}
```

---

## Interaction Design

### Gamepad Navigation Patterns

#### Focus Management
- **Visible Focus**: Always show focused element with high contrast
- **Predictable Navigation**: Grid-based movement with clear paths
- **Wraparound**: Edges connect for continuous navigation
- **Quick Access**: Number shortcuts for direct game selection

#### Input Mapping
```typescript
interface GamepadMapping {
  // Navigation
  dpad_up: 'navigate_up',
  dpad_down: 'navigate_down',
  dpad_left: 'navigate_left',
  dpad_right: 'navigate_right',
  
  // Actions
  button_a: 'select',        // Primary action
  button_b: 'back',          // Cancel/back
  button_x: 'quick_access',  // Quick menu
  button_y: 'info',          // Game info
  
  // System
  button_start: 'menu',      // Main menu
  button_select: 'settings'  // Settings
}
```

#### Animation Timing
```css
/* Standard transitions */
--transition-fast: 0.1s ease-out;
--transition-normal: 0.2s ease-out;
--transition-slow: 0.3s ease-out;

/* Focus transitions */
--transition-focus: 0.15s cubic-bezier(0.4, 0, 0.2, 1);

/* Game launch transitions */
--transition-launch: 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
```

### Feedback Systems

#### Visual Feedback
- **Immediate Response**: All interactions have visual feedback within 100ms
- **Progressive Enhancement**: Hover → Focus → Active states
- **Status Communication**: Clear indicators for system state

#### Audio Feedback (Optional)
- **Navigation Sounds**: Subtle beeps for movement
- **Selection Sounds**: Confirmation tones for actions
- **System Sounds**: Startup, error, and status audio cues

---

## Responsive Design

### Breakpoint System
```css
/* Mobile-first approach */
--breakpoint-sm: 640px;   /* Small tablets */
--breakpoint-md: 768px;   /* Large tablets */
--breakpoint-lg: 1024px;  /* Small laptops */
--breakpoint-xl: 1280px;  /* Desktops */
--breakpoint-2xl: 1536px; /* Large screens */

/* Arcade-specific breakpoints */
--breakpoint-arcade-hd: 1920px;   /* Standard HD arcade */
--breakpoint-arcade-4k: 3840px;   /* 4K arcade displays */
```

### Layout Adaptations
#### Small Screens (768px and below)
- 2-column grid for game cards
- Larger touch targets for touch-screen cabinets
- Simplified navigation with larger buttons

#### Medium Screens (768px - 1200px)
- 3-column grid for optimal viewing
- Standard component sizes
- Full feature set available

#### Large Screens (1200px+)
- 4-5 column grid for maximum game visibility
- Enhanced visual effects and animations
- Additional UI elements and information

### Accessibility

#### Controller-Only Navigation
- **Tab Order**: Logical flow through all interactive elements
- **Focus Trapping**: Modal dialogs contain focus appropriately
- **Skip Links**: Quick navigation to main content areas

#### Visual Accessibility
- **High Contrast**: Minimum 7:1 ratio for all text
- **Large Touch Targets**: Minimum 44px for all interactive elements
- **Clear Visual Hierarchy**: Consistent heading structure and spacing

#### Performance Accessibility
- **Reduced Motion**: Respect user preferences for reduced motion
- **Loading States**: Clear feedback during loading operations
- **Error Handling**: Graceful degradation and clear error messages

---

## Implementation Guidelines

### CSS Architecture

#### Utility-First Approach
Using TailwindCSS 4.x with custom design tokens:

```css
@theme {
  /* Import Frontier design tokens */
  --color-frontier-*: /* values */;
  
  /* Extend with arcade-specific tokens */
  --color-neon-*: /* values */;
  --surface-arcade-*: /* values */;
}
```

#### Component Organization
```
src/lib/styles/
├── base.css           # Reset and base styles
├── tokens.css         # Design tokens and variables
├── components.css     # Component-specific styles
├── utilities.css      # Custom utility classes
└── animations.css     # Keyframes and transitions
```

### Component Development

#### Svelte Component Structure
```typescript
// GameCard.svelte
<script lang="ts">
  export let game: Game;
  export let focused: boolean = false;
  export let onClick: () => void;
  
  // Component logic
</script>

<div 
  class="game-card"
  class:focused
  class:playing={game.status === 'playing'}
  on:click={onClick}
  on:keydown={handleKeydown}
  tabindex="0"
  role="button"
  aria-label={`Select ${game.title}`}
>
  <!-- Component template -->
</div>

<style>
  /* Component-specific styles */
  .game-card {
    /* Use design tokens */
  }
</style>
```

#### State Management
```typescript
// stores/navigation.ts
import { writable } from 'svelte/store';

interface NavigationState {
  focusedIndex: number;
  gridDimensions: { rows: number; cols: number };
  games: Game[];
}

export const navigationState = writable<NavigationState>({
  focusedIndex: 0,
  gridDimensions: { rows: 0, cols: 0 },
  games: []
});
```

### Performance Optimization

#### Rendering Performance
- Use `requestAnimationFrame` for smooth animations
- Implement virtual scrolling for large game libraries
- Lazy load game assets and metadata
- Optimize image sizes and formats (WebP, AVIF)

#### Memory Management
- Clean up event listeners and subscriptions
- Implement proper garbage collection for game assets
- Monitor memory usage in long-running kiosk mode
- Use efficient data structures for game metadata

---

## Testing Strategy

### Visual Testing
- **Chromatic**: Visual regression testing for components
- **Storybook**: Component documentation and testing
- **Cross-browser**: Ensure compatibility across different browsers

### Accessibility Testing
- **axe-core**: Automated accessibility testing
- **Manual Testing**: Keyboard and gamepad navigation
- **Screen Reader**: Compatibility testing

### Performance Testing
- **Lighthouse**: Core web vitals and performance metrics
- **WebPageTest**: Real-world performance testing
- **Custom Metrics**: 60fps maintenance and input latency

---

## Maintenance

### Design Token Updates
- Version control all design token changes
- Document breaking changes and migration paths
- Maintain backwards compatibility when possible
- Coordinate updates across all Frontier Tower projects

### Component Library Evolution
- Regular audit of component usage and performance
- Gather feedback from developers and users
- Plan deprecation cycles for outdated components
- Document best practices and usage guidelines

---

## Resources

### Brand Guidelines
- [Frontier Tower Brand Guidelines](https://frontiertower.io/brand)
- [Arcade UI Research Report](./ARCADE_UI_RESEARCH.md)
- [Web Gamepad API Documentation](./WEB_GAMEPAD_INTEGRATION.md)

### Development Tools
- **Figma**: Design system documentation and prototyping
- **Storybook**: Component library development
- **TailwindCSS**: Utility-first CSS framework
- **SvelteKit**: Application framework and routing

### Inspiration
- Modern arcade cabinet interfaces
- Retro gaming platform designs
- Console gaming menu systems
- Cyberpunk and neon aesthetic references

---

**Next Steps:**
1. Create Figma design system library
2. Implement core components in Storybook
3. Integrate with existing Frontier Tower projects
4. User testing with actual arcade cabinet setup

---

## Advanced Design Patterns

### Factory Pattern for Game Launchers

#### Purpose
The Factory Pattern provides a clean, extensible way to create game launcher instances based on game type. This decouples the game service from specific launcher implementations and allows easy addition of new game types.

#### Architecture

**Core Interfaces:**
```typescript
interface IGameLauncher {
  launch(game: Game, options?: LaunchOptions): Promise<void>;
  stop(gameId: string): Promise<void>;
  isRunning(gameId: string): boolean;
  getSession(gameId: string): GameSession | null;
  getStatistics(): LauncherStatistics;
  readonly type: string;
}

interface IGameLauncherFactory {
  register(gameType: string, launcher: IGameLauncher): void;
  getLauncher(game: Game): IGameLauncher;
  hasLauncher(gameType: string): boolean;
  getSupportedTypes(): string[];
}
```

**Implementations:**
- `WebGameLauncher`: Adapter wrapping WebGameManager for web-based games
- `PythonGameLauncher`: Launcher for Python games via backend API
- `GameLauncherFactory`: Singleton factory managing launcher registry

#### Usage Example
```typescript
// Service layer uses factory to get appropriate launcher
const launcher = launcherFactory.getLauncher(game);
await launcher.launch(game, { enableFullscreen: true, enableSound: true });

// Register custom launcher for new game type
const dockerLauncher = new DockerGameLauncher();
launcherFactory.register('docker', dockerLauncher);
```

#### Benefits
- **Open/Closed Principle**: Add new game types without modifying existing code
- **Single Responsibility**: Each launcher handles one game type
- **Testability**: Easy to mock and test launchers independently
- **Flexibility**: Runtime registration of custom launchers

#### File Structure
```
src/lib/patterns/factory/
├── types.ts                 # Core interfaces
├── GameLauncherFactory.ts   # Singleton factory
├── WebGameLauncher.ts       # Web game launcher
├── PythonGameLauncher.ts    # Python game launcher
├── factory.test.ts          # Comprehensive tests (28 tests)
└── index.ts                 # Public exports
```

### State Management Store Pattern

#### Purpose
The Store Pattern provides centralized, predictable state management with middleware support. Inspired by Redux, it enables type-safe state updates through actions and reducers while supporting cross-cutting concerns via middleware.

#### Architecture

**Core Concepts:**
```typescript
// State shape
interface AppState {
  games: GameState;
  ui: UIState;
  // ... other slices
}

// Actions
interface Action<T = string, P = any> {
  type: T;
  payload?: P;
}

// Reducer - pure function
type Reducer<S> = (state: S, action: Action) => S;

// Middleware - cross-cutting concerns
type Middleware<S> = (
  store: IStore<S>
) => (next: (action: Action) => void) => (action: Action) => void;
```

**Store Implementation:**
- **Immutable Updates**: All state changes create new objects
- **Middleware Pipeline**: Logging, persistence, analytics
- **Subscription System**: Components subscribe to state changes
- **Reducer Composition**: Combine multiple reducers for modularity

#### Game State Slice
```typescript
// Game state shape
interface GameState {
  games: Game[];
  currentGameId: string | null;
  loading: boolean;
  error: string | null;
  searchQuery: string;
  filteredGames: Game[];
}

// Action creators
const gameActions = {
  setGames: (games: Game[]) => ({ type: 'game/setGames', payload: games }),
  setCurrentGame: (gameId: string | null) => ({ type: 'game/setCurrentGame', payload: gameId }),
  setLoading: (loading: boolean) => ({ type: 'game/setLoading', payload: loading }),
  setError: (error: string) => ({ type: 'game/setError', payload: error }),
  // ... more actions
};

// Reducer handles actions immutably
const gameReducer: Reducer<GameState> = (state, action) => {
  switch (action.type) {
    case 'game/setGames':
      return { ...state, games: action.payload, filteredGames: action.payload };
    case 'game/setCurrentGame':
      return { ...state, currentGameId: action.payload };
    // ... more cases
    default:
      return state;
  }
};
```

#### Middleware System

**Logging Middleware:**
```typescript
const loggingMiddleware = createLoggingMiddleware({
  enabled: true,
  level: 'log',
  collapsed: false,
  filter: (action) => !action.type.startsWith('@@internal')
});
```

**Persistence Middleware:**
```typescript
const persistenceMiddleware = createPersistenceMiddleware({
  key: 'arcade-portal-state',
  debounce: 300,
  serialize: (state) => ({ games: state.games }), // Only persist certain slices
  deserialize: (saved) => ({ ...initialState, ...saved })
});
```

#### Usage Example
```typescript
// Create store with middleware
const store = createStore({
  reducer: gameReducer,
  initialState: initialGameState,
  middleware: [loggingMiddleware, persistenceMiddleware]
});

// Subscribe to changes
const unsubscribe = store.subscribe((state) => {
  console.log('State changed:', state);
});

// Dispatch actions
store.dispatch(gameActions.setGames(games));
store.dispatch(gameActions.setCurrentGame('game-1'));

// Clean up
unsubscribe();
```

#### Benefits
- **Predictable State**: Single source of truth with clear update path
- **Time Travel**: Middleware can log all actions for debugging
- **Persistence**: Automatic state saving/loading via middleware
- **Testability**: Pure reducers are easy to test
- **Scalability**: Combine reducers for modular state management

#### File Structure
```
src/lib/patterns/store/
├── types.ts                      # Core interfaces
├── Store.ts                      # Store implementation
├── middleware/
│   ├── loggingMiddleware.ts      # Development logging
│   ├── persistenceMiddleware.ts  # LocalStorage persistence
│   └── index.ts
├── slices/
│   ├── gameSlice.ts              # Game state management
│   └── ...                       # Future slices
├── store.test.ts                 # Comprehensive tests (27 tests)
└── index.ts                      # Public exports
```

#### Testing Coverage
- **Store Tests**: 9 tests covering state, dispatch, listeners
- **Middleware Tests**: 7 tests for logging and persistence
- **Reducer Composition**: 2 tests for combineReducers
- **Game Slice Tests**: 9 tests for all action creators
- **Total**: 27 comprehensive tests with 100% coverage

---

### Modal & Dialog System

- **Component**: `Modal.svelte` provides the portal-wide dialog with dismissible header, content, and footer slots.
- **Backdrop**: Uses `rgba(10,10,10,0.75)` overlay with fade-in animation (`fade-in 0.2s`).
- **Entry Animation**: Dialog scales from 0.95 to 1 using `modal-pop` easing, aligning with the Week 2 animation guidelines.
- **Focus Management**: Modal traps keyboard focus within the dialog and restores the previously focused element on close.
- **Icons**: `Icon.svelte` exposes frontier-specific SVG glyphs (`controller`, `warning`, `info`, etc.) for consistent chrome across modals and status banners.
