# 🧪 Frontier Arcade Portal Testing Strategy

**Version:** 1.0
**Last Updated:** October 2025
**Status:** Active

---

## Overview

Comprehensive testing strategy for the Frontier Arcade Portal, covering unit tests, component tests, integration tests, accessibility testing, and visual regression testing.

## Testing Stack

### Frontend Testing
- **Vitest**: Unit and component testing
- **@testing-library/svelte**: Component testing utilities
- **Storybook**: Component development and visual testing
- **@storybook/addon-a11y**: Accessibility testing in Storybook
- **@storybook/addon-viewport**: Responsive design testing

### Backend Testing
- **pytest**: Python testing framework
- **pytest-asyncio**: Async test support
- **httpx**: HTTP client for API testing

---

## 1. Unit & Component Testing

### Running Tests

```bash
# Frontend tests
cd frontend
npm run test          # Run all tests
npm run test:watch    # Watch mode
npm run test:coverage # With coverage report

# Backend tests
cd api
source .venv/bin/activate
pytest -v             # Verbose output
pytest --cov=app      # With coverage
```

### Component Test Example

```typescript
// GameCard.test.ts
import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect } from 'vitest';
import GameCard from './GameCard.svelte';

describe('GameCard', () => {
  const mockGame = {
    id: 'test-game',
    title: 'Test Game',
    description: 'A test game',
    status: 'available' as const,
    meta: { players: '1-2', genre: 'Action' }
  };

  it('renders game information correctly', () => {
    const { getByText } = render(GameCard, {
      props: { game: mockGame, focused: false }
    });

    expect(getByText('Test Game')).toBeInTheDocument();
    expect(getByText('A test game')).toBeInTheDocument();
  });

  it('responds to gamepad/keyboard input', async () => {
    const { component, getByRole } = render(GameCard, {
      props: { game: mockGame, focused: true }
    });

    const card = getByRole('button');
    await fireEvent.keyDown(card, { key: 'Enter' });

    // Verify onSelect event was dispatched
  });

  it('displays correct status indicator', () => {
    const { container } = render(GameCard, {
      props: { game: { ...mockGame, status: 'playing' }, focused: false }
    });

    const statusBadge = container.querySelector('.status-playing');
    expect(statusBadge).toBeInTheDocument();
  });
});
```

### Backend Test Example

```python
# tests/test_api_routes.py
import pytest
from httpx import AsyncClient, ASGITransport
from app.main import create_app

@pytest.mark.asyncio
async def test_list_games():
    app = create_app()
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/api/v1/games")
        assert response.status_code == 200
        data = response.json()
        assert "games" in data
        assert isinstance(data["games"], list)

@pytest.mark.asyncio
async def test_health_check():
    app = create_app()
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/api/v1/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "ok"
        assert "system" in data
```

---

## 2. Storybook Component Development

### Running Storybook

```bash
cd frontend
npm run storybook     # Start Storybook on port 6006
npm run build-storybook # Build static Storybook
```

### Story Example

```typescript
// StatusIndicator.stories.ts
import type { Meta, StoryObj } from '@storybook/svelte';
import StatusIndicator from './StatusIndicator.svelte';

const meta = {
  title: 'Primitives/StatusIndicator',
  component: StatusIndicator,
  tags: ['autodocs'],
  argTypes: {
    status: {
      control: 'select',
      options: ['online', 'playing', 'error', 'loading', 'offline']
    }
  }
} satisfies Meta<StatusIndicator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Online: Story = {
  args: {
    status: 'online',
    showIcon: true,
    showLabel: true,
    pulse: true
  }
};
```

---

## 3. Accessibility Testing

### Automated A11y Testing

Storybook includes the `@storybook/addon-a11y` addon with WCAG 2.1 AA compliance checking:

**Accessibility Rules Enabled:**
- Color contrast (WCAG AA)
- Button naming
- ARIA roles validation
- Form label requirements
- Keyboard navigation
- Screen reader compatibility

### Testing Workflow

1. **Open Storybook** at `http://localhost:6006`
2. **Navigate to any story**
3. **Check "Accessibility" tab** in the addons panel
4. **Review violations** and warnings
5. **Fix issues** and verify

### Manual A11y Testing Checklist

- [ ] Keyboard navigation works for all interactive elements
- [ ] Focus indicators are visible and have sufficient contrast
- [ ] All images have alt text
- [ ] Form inputs have associated labels
- [ ] Color contrast meets WCAG AA standards (4.5:1 for text)
- [ ] Screen reader announces all important content
- [ ] No keyboard traps exist
- [ ] Skip links allow bypassing navigation

### Testing Tools

- **NVDA** (Windows): Free screen reader
- **JAWS** (Windows): Professional screen reader
- **VoiceOver** (macOS/iOS): Built-in screen reader
- **axe DevTools**: Browser extension for accessibility testing
- **Lighthouse**: Chrome DevTools audit

---

## 4. Visual Regression Testing

### Setup with Chromatic (Recommended)

```bash
# Install Chromatic
npm install --save-dev chromatic

# Add script to package.json
"chromatic": "chromatic --project-token=<token>"

# Run visual regression tests
npm run chromatic
```

### Alternative: Percy

```bash
npm install --save-dev @percy/cli @percy/storybook

# Add to package.json
"percy": "percy storybook http://localhost:6006"

# Run Percy
npm run build-storybook
npx percy storybook ./storybook-static
```

### Snapshot Testing with Vitest

```typescript
import { render } from '@testing-library/svelte';
import { describe, it, expect } from 'vitest';
import GameCard from './GameCard.svelte';

describe('GameCard snapshots', () => {
  it('matches snapshot for available state', () => {
    const { container } = render(GameCard, {
      props: { game: mockGame, focused: false }
    });

    expect(container).toMatchSnapshot();
  });

  it('matches snapshot for focused state', () => {
    const { container } = render(GameCard, {
      props: { game: mockGame, focused: true }
    });

    expect(container).toMatchSnapshot();
  });
});
```

---

## 5. Integration Testing

### E2E Testing Setup (Playwright)

```bash
npm install --save-dev @playwright/test

# playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure'
  },
  webServer: {
    command: 'npm run dev',
    port: 3000
  }
});
```

### E2E Test Example

```typescript
// tests/e2e/game-launch.spec.ts
import { test, expect } from '@playwright/test';

test('user can launch a game with gamepad', async ({ page }) => {
  await page.goto('/');

  // Wait for games to load
  await expect(page.locator('.game-card').first()).toBeVisible();

  // Simulate gamepad navigation
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');

  // Verify game launch overlay appears
  await expect(page.locator('.game-launcher-overlay')).toBeVisible();
  await expect(page.locator('.game-title-large')).toContainText('Pacman');
});

test('accessibility tree is correct', async ({ page }) => {
  await page.goto('/');

  // Check for proper ARIA labels
  const grid = page.locator('[role="grid"]');
  await expect(grid).toBeVisible();
  await expect(grid).toHaveAttribute('aria-label', 'Arcade game selection');

  // Verify keyboard navigation
  await page.keyboard.press('Tab');
  const focusedElement = page.locator(':focus');
  await expect(focusedElement).toBeVisible();
});
```

---

## 6. Performance Testing

### Lighthouse CI

```yaml
# .lighthouserc.json
{
  "ci": {
    "collect": {
      "url": ["http://localhost:3000"],
      "numberOfRuns": 3,
      "settings": {
        "preset": "desktop"
      }
    },
    "assert": {
      "assertions": {
        "categories:performance": ["error", {"minScore": 0.9}],
        "categories:accessibility": ["error", {"minScore": 0.95}],
        "categories:best-practices": ["error", {"minScore": 0.9}],
        "first-contentful-paint": ["error", {"maxNumericValue": 2000}],
        "interactive": ["error", {"maxNumericValue": 3500}]
      }
    }
  }
}
```

### Animation Performance

Monitor FPS during animations:

```typescript
// Test 60fps requirement
let frameCount = 0;
let lastTime = performance.now();

function measureFPS() {
  const now = performance.now();
  frameCount++;

  if (now >= lastTime + 1000) {
    const fps = Math.round((frameCount * 1000) / (now - lastTime));
    console.log(`FPS: ${fps}`);
    expect(fps).toBeGreaterThanOrEqual(60);

    frameCount = 0;
    lastTime = now;
  }

  requestAnimationFrame(measureFPS);
}
```

---

## 7. Testing Best Practices

### Arcade-Specific Considerations

1. **Distance Viewing**: Test components at 1920x1080 (HD arcade resolution)
2. **Gamepad Input**: Always test with gamepad simulation
3. **High Contrast**: Verify visibility in high-contrast mode
4. **Reduced Motion**: Ensure functionality with `prefers-reduced-motion`
5. **60fps Requirement**: Monitor animation performance
6. **Focus Management**: Test navigation flow with keyboard/gamepad only

### Coverage Goals

- **Unit Tests**: 80%+ coverage
- **Component Tests**: 90%+ coverage for UI components
- **Integration Tests**: All critical user flows
- **Accessibility**: 0 violations (WCAG AA)
- **Performance**: 60fps animations, <3s load time

### CI/CD Integration

```yaml
# .github/workflows/test.yml
name: Test Suite

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Frontend Tests
        run: |
          cd frontend
          npm ci
          npm run test:coverage
          npm run build-storybook

      - name: Backend Tests
        run: |
          cd api
          uv pip install -e ".[dev]"
          pytest --cov=app --cov-report=xml

      - name: Accessibility Tests
        run: |
          cd frontend
          npm run storybook &
          npx wait-on http://localhost:6006
          npx storybook-test-runner --url http://localhost:6006

      - name: E2E Tests
        run: |
          cd frontend
          npx playwright test
```

---

## 8. Testing Commands Reference

### Frontend
```bash
npm run test                  # Run all tests
npm run test:watch            # Watch mode
npm run test:coverage         # With coverage
npm run storybook             # Start Storybook
npm run build-storybook       # Build Storybook
npm run test:e2e              # Run Playwright tests
npm run test:e2e:headed       # Run with browser visible
```

### Backend
```bash
pytest                        # Run all tests
pytest -v                     # Verbose
pytest --cov=app              # With coverage
pytest -k "test_games"        # Run specific test
pytest --lf                   # Run last failed
pytest --pdb                  # Debug on failure
```

---

## Next Steps

1. ✅ Unit tests for core components
2. ✅ Storybook stories with a11y addon
3. ⏳ E2E tests for critical user flows
4. ⏳ Visual regression baseline
5. ⏳ Performance benchmarks
6. ⏳ CI/CD pipeline setup

For questions or issues, consult the [Implementation Plan](./planning/IMPLEMENTATION_PLAN.md).
