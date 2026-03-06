## Project Structure

- `apps/suimasen/` — Next.js 15.0.x App Router app (port 4000)
- `apps/suimasen-e2e/` — Playwright E2E tests
- `libs/i18n/` — Shared i18n utilities (Lingui)

### Commands

```bash
pnpm dev                        # Start all apps in dev mode
pnpm build                      # Build all apps
pnpm nx run suimasen:dev        # Dev server for suimasen (port 4000)
pnpm nx run suimasen:build      # Production build for suimasen
pnpm lint                       # Lint all projects
pnpm test                       # Run unit tests (Jest)
pnpm nx run suimasen-e2e:e2e    # Run Playwright E2E tests
pnpm i18n:extract               # Extract i18n messages to .po files
pnpm i18n:compile               # Compile .po to .ts for runtime
```

After modifying translatable strings, always run `pnpm i18n:extract && pnpm i18n:compile`.
