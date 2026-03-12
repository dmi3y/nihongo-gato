# Workspace Generators

Custom Nx generators in `tools/workspace-plugin/` that scaffold common app configurations. All generators are idempotent — safe to re-run on existing apps.

## Usage

```bash
pnpm nx g @nihongo-gato/workspace-plugin:<generator> --name=<app>
```

## Available Generators

| Generator | Purpose | Docs |
|-----------|---------|------|
| `app-i18n` | Scaffold Lingui i18n setup | [internalization.md](internalization.md) |
| `app-pwa` | Scaffold Serwist PWA setup | [serwist-for-pwa.md](serwist-for-pwa.md) |
| `app-vercel` | Scaffold Terraform Vercel project | [terraform-vercel-deployments.md](terraform-vercel-deployments.md) |

## app-i18n

```bash
pnpm nx g @nihongo-gato/workspace-plugin:app-i18n --name=<app>
```

Scaffolds:

- `src/i18n.ts` — message loader using `createGetI18nInstance`
- `src/locales/{en,ja,ru}/messages.po` — empty catalog files
- `src/middleware.ts` — locale detection and redirect
- `src/app/[lang]/layout.tsx` — server layout with `LinguiClientProvider`

Patches:

- `next.config.js` — adds `@lingui/swc-plugin` to SWC plugins
- `lingui.config.ts` — registers the app's catalog entry

Cross-generator awareness: if `sw.ts` exists (PWA already set up), the middleware matcher automatically excludes PWA routes.

## app-pwa

```bash
pnpm nx g @nihongo-gato/workspace-plugin:app-pwa --name=<app>
```

Scaffolds:

- `src/app/sw.ts` — service worker with Serwist
- `src/app/manifest.ts` — web app manifest route handler
- `~offline/page.tsx` — offline fallback (placed under `[lang]/` if i18n detected)
- `public/icons/` — default app icons (5 PNGs)

Patches:

- `next.config.js` — adds `withSerwist` plugin
- `tsconfig.json` — adds `@serwist/next/typings`, `webworker` lib, `public/sw.js` exclude
- `src/middleware.ts` — adds PWA route exclusions (if middleware exists)
- `src/app/layout.tsx` — adds `Viewport` export, favicon links
- `src/app/[lang]/layout.tsx` (or root layout) — adds PWA `Metadata` export

Cross-generator awareness: detects `[lang]` directory to place offline page and metadata in the correct layout.

## app-vercel

```bash
pnpm nx g @nihongo-gato/workspace-plugin:app-vercel \
  --name=<app> \
  --repo=<owner/repo> \
  --environments=<env1,env2,...> \
  [--teamId=<id>]
```

Scaffolds:

- `infra/main.tf` — Terraform provider config (shared across apps)
- `infra/.gitignore` — standard Terraform ignores
- `infra/.terraform-version` — pins Terraform version
- `infra/<app>.tf` — Vercel project resource with `for_each` over environments

## Plugin Structure

```
tools/workspace-plugin/
  generators.json           # Nx plugin registration
  package.json
  tsconfig.json
  src/
    index.ts                # Barrel export
    generators/
      app-i18n/
        schema.json         # Input schema
        generator.ts        # Implementation
        generator.spec.ts   # Tests
      app-pwa/
        schema.json
        generator.ts
        generator.spec.ts
        files/              # Static file templates (icons)
      app-vercel/
        schema.json
        generator.ts
        generator.spec.ts
```

## Testing

```bash
pnpm nx test workspace-plugin
```

Tests use `createTreeWithEmptyWorkspace()` from `@nx/devkit/testing` to run generators against a virtual filesystem. Each generator's test suite covers:

- Error handling (missing app, invalid input)
- File creation (all scaffolded files)
- Config patching (next.config.js, tsconfig.json, lingui.config.ts, middleware, layouts)
- Cross-generator detection (PWA ↔ i18n awareness)
- Idempotency (no duplicates on re-run)

## Creating a New Generator

1. Create `src/generators/<name>/schema.json` with input properties
2. Create `src/generators/<name>/generator.ts` exporting a default async function `(tree: Tree, schema: Schema) => void`
3. Register in `generators.json`
4. Add tests in `generator.spec.ts`

Use `writeIfMissing(tree, path, content)` pattern for idempotent file creation. Use regex-based patching for modifying existing config files, always checking for the marker string before applying.
