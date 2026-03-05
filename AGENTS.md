# nihongo-gato

Nx monorepo with pnpm. Japanese language learning app.

## Project Structure

- `apps/suimasen/` — Next.js 15.0.x App Router app (port 4000)
- `apps/suimasen-e2e/` — Playwright E2E tests
- `libs/i18n/` — Shared i18n utilities (Lingui)

## Commands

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

## i18n (Lingui)

### Architecture

- **Shared lib** (`libs/i18n`): Exports `createGetI18nInstance`, `LinguiClientProvider`, locale constants
- **Per-app catalogs**: Each app owns its `.po` files in `src/locales/{locale}/messages.po`
- **App-level i18n setup**: Each app creates `src/i18n.ts` calling `createGetI18nInstance` with its own message loader
- **Root config**: `lingui.config.ts` at workspace root defines catalogs per app

### Locales

en (source), ja, ru

### Commands

```bash
pnpm i18n:extract   # Extract messages from source to .po files
pnpm i18n:compile   # Compile .po to .ts for runtime
```

### Usage in Components

**Server Components** — use macros + `setI18n`:
```tsx
import { Trans } from '@lingui/react/macro';
import { setI18n } from '@lingui/react/server';
import { getI18nInstance } from '@/i18n';

export default async function Page({ params }) {
  const { lang } = await params;
  const i18n = await getI18nInstance(lang);
  setI18n(i18n);  // Required in every page/layout using translations

  return <Trans>Hello world</Trans>;
}
```

**Client Components** — use `useLingui` hook:
```tsx
'use client';
import { useLingui } from '@lingui/react/macro';

function MyComponent() {
  const { t } = useLingui();
  return <p>{t`Hello`}</p>;
}
```

### Adding a new app

1. Add catalog entry in `lingui.config.ts`
2. Create `apps/<name>/src/i18n.ts` with `createGetI18nInstance`
3. Run `pnpm i18n:extract`

## Versioning (Nx Release)

Uses Nx Release with version plans (changeset-like files) and conventional commits.

- Only `apps/*` are versioned (e2e and libs are excluded)
- **Independent versioning**: each app has its own version (not locked together)
- Current version is read from `package.json` on disk
- Conventional commits + version plan files both contribute to version bumps
- Per-project changelogs in `apps/<name>/CHANGELOG.md` (no workspace-level changelog)

### Commands

```bash
pnpm nx release plan              # Create a version plan file (interactive)
pnpm nx release plan:check        # Verify version plans exist for changed projects
pnpm nx release --dry-run         # Preview release
pnpm nx release                   # Bump versions, generate changelog, commit, tag
pnpm nx release --first-release   # First release (no prior tags)
```

### CI/CD (batched Release PR)

- **PR check**: `nx release plan:check` runs in CI to enforce version plans on PRs
- **On merge to main**: Workflow runs `nx release version` + `nx release changelog`, creates/updates a `release/next` PR with the bumped versions and changelog
- **On release PR merge**: Workflow creates per-app git tags (e.g. `suimasen@0.1.0`)
- Release PR title contains `Version Bumps and Change Log Updates` (used to distinguish release merges from feature merges)
- After release PR merge, the `release` branch is cleaned up automatically

### Version plan files

Stored in `.nx/version-plans/` as markdown with YAML front matter:

```md
---
suimasen: minor
---

Description of changes for CHANGELOG.md
```

### Next.js + SWC Plugin Compatibility

Next.js is pinned to **15.0.x** to maintain compatibility with `@lingui/swc-plugin@5.3.0`.
The SWC plugin is required for Lingui macro transforms (`<Trans>`, `t`, `useLingui`).

**Why not newer Next.js?** The `@lingui/swc-plugin` WASM binary must match the exact
`swc_core` ABI used by Next.js. As of March 2026, no compatible plugin version exists
for Next.js 15.1+ or 16.x due to Turbopack's different SWC integration.

Tracked upstream: https://github.com/lingui/swc-plugin/issues/179

**Do not upgrade Next.js** without first verifying SWC plugin compatibility.
