# UI Testing

This document describes the UI testing approach for the NihongoGato workspace.

## Testing levels

Use a layered strategy:

- Unit tests: test isolated components, hooks, and pure logic.
- Integration tests: test feature behavior across multiple components.
- End-to-end (E2E) tests: test real user flows in a browser.
- Component playground checks: use React Cosmos for rapid visual and state checks.

## Tooling in this workspace

- Unit and integration: Jest + Testing Library
- E2E: Playwright (project: suimasen-e2e)
- Task orchestration: Nx
- Package manager: pnpm

## Run tests

Run all unit tests in the workspace:

```bash
pnpm test
```

Run unit tests for the app only:

```bash
pnpm nx run suimasen:test
```

Run all lint checks:

```bash
pnpm lint
```

Run E2E tests:

```bash
pnpm nx run suimasen-e2e:e2e
```

## Recommended component test pattern

Use this structure when writing component tests:

1. Arrange: render with minimal required props and providers.
2. Act: simulate user behavior with realistic interactions.
3. Assert: verify visible output and accessibility-facing behavior.

Guidelines:

- Prefer queries that reflect user behavior (role, label, text).
- Avoid implementation-coupled assertions (internal state, CSS class names) unless necessary.
- Keep test fixtures small and explicit.

## React Cosmos workflow

React Cosmos is intended for fast manual component validation and state exploration.

Typical usage pattern:

1. Create fixtures close to the component (for example next to UI components).
2. Add representative states: loading, empty, success, and error.
3. Validate visual states and interaction edge cases before writing or updating tests.
4. Convert bugs found in Cosmos into automated unit/integration tests.

Suggested Nx targets for app-level Cosmos usage:

- suimasen:cosmos for local Cosmos dev server
- suimasen:cosmos-build for static Cosmos build

If these targets are not available yet, add them before adopting Cosmos in CI.

## What to test first

Prioritize critical learning flows:

- Kana practice interactions
- Game progress and failure/success transitions
- Offline and PWA fallback routes
- Language switching and localized content rendering

## CI expectations

Before opening a PR, run at minimum:

```bash
pnpm lint
pnpm test
```

For UI-heavy changes, also run:

```bash
pnpm nx run suimasen-e2e:e2e
```

## Troubleshooting

Common checks when tests fail:

- Ensure test files are named with .test.ts(x) or .spec.ts(x).
- Ensure environment-specific APIs are mocked in Jest.
- Ensure asynchronous UI updates are awaited.
- Ensure required providers (i18n, routing, theme) are included in render helpers.
