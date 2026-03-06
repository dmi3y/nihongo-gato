## i18n (Lingui)

### Architecture

- **Shared lib** (`libs/i18n`): Exports `createGetI18nInstance`, `LinguiClientProvider`, locale constants
- **Per-app catalogs**: Each app owns its `.po` files in `src/locales/{locale}/messages.po`
- **App-level i18n setup**: Each app creates `src/i18n.ts` calling `createGetI18nInstance` with its own message loader
- **Root config**: `lingui.config.ts` at workspace root defines catalogs per app

### Adding i18n to a New App

```bash
pnpm nx g @nihongo-gato/workspace-plugin:app-i18n --name=<app-name>
```

This scaffolds:
- `src/i18n.ts` — message loader using `createGetI18nInstance`
- `src/locales/{en,ja,ru}/messages.po` — empty catalog files
- `src/middleware.ts` — locale detection and redirect
- `src/app/[lang]/layout.tsx` — server layout with `LinguiClientProvider`
- `next.config.js` — adds `@lingui/swc-plugin` to experimental SWC plugins
- `lingui.config.ts` — registers the app's catalog entry

All steps are idempotent — existing files/entries are skipped.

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
  setI18n(i18n); // Required in every page/layout using translations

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
