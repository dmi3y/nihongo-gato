# Serwist PWA Integration

This project uses [Serwist](https://serwist.pages.dev) (v9) to add service worker and PWA capabilities to Next.js apps.

## Packages

- `@serwist/next` — Next.js plugin that bundles and injects the service worker during build
- `serwist` (devDependency) — core library providing precaching, runtime caching, and offline fallback utilities

## How It Works

### Build-time

The `withSerwist` plugin in `next.config.js` compiles `src/app/sw.ts` into `public/sw.js` at build time. It also injects a precache manifest (`self.__SW_MANIFEST`) containing hashed URLs for all static assets and pages.

The service worker is **disabled** when `NODE_ENV === 'development'` to avoid caching issues during local development.

### Runtime

On production, the generated `sw.js` is served at `/sw.js` and automatically registered by the injected registration script. It handles:

- **Precaching** — all build assets are cached on install
- **Runtime caching** — uses `defaultCache` from `@serwist/next/worker` (network-first for pages, stale-while-revalidate for static assets)
- **Navigation preload** — speeds up navigation requests by starting the network fetch in parallel with service worker boot
- **Offline fallback** — serves `/~offline` when a navigation request fails (e.g., user is offline)

## File Structure

```
apps/suimasen/
  next.config.js          # withSerwist plugin configuration
  src/app/
    sw.ts                  # Service worker source
    manifest.ts            # Web app manifest (Next.js route handler)
    [lang]/~offline/
      page.tsx             # Offline fallback page
  public/
    sw.js                  # Generated (gitignored)
    swe-worker-*.js        # Generated (gitignored)
```

## Configuration

### next.config.js

```js
const withSerwist = withSerwistInit({
  swSrc: 'src/app/sw.ts', // service worker source (relative to app root)
  swDest: 'public/sw.js', // output path
  additionalPrecacheEntries: [{ url: '/~offline', revision }],
  disable: process.env.NODE_ENV === 'development',
});
```

Key options:

- `swSrc` / `swDest` — source and output paths for the service worker
- `additionalPrecacheEntries` — pages to precache that aren't auto-discovered (the offline page needs this)
- `disable` — skips SW bundling entirely; used to disable in dev mode

### sw.ts

The service worker source uses the Serwist API directly. Key settings:

- `skipWaiting: true` — activate new SW immediately without waiting for old clients to close
- `clientsClaim: true` — take control of all open tabs on activation
- `navigationPreload: true` — enable navigation preload for faster page loads
- `runtimeCaching: defaultCache` — sensible defaults from `@serwist/next/worker`
- `fallbacks.entries` — maps failed navigation requests to the offline page

### manifest.ts

Uses the Next.js [Metadata Route Handler](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/manifest) convention. Exported at `/manifest.webmanifest`. Update this file to change app name, icons, theme color, etc.

Icons referenced in the manifest should be placed in `apps/suimasen/public/icons/`.

## Testing Locally

The service worker only runs in production builds. To test:

```bash
pnpm nx start suimasen -p 4001
```

Then open `http://localhost:4001` and use Chrome DevTools:

1. **Application > Manifest** — verify the manifest is valid and the app is installable (install icon should appear in the address bar)
2. **Application > Service Workers** — verify `sw.js` is registered and active
3. **Application > Storage > Cache Storage** — verify precached assets are listed
4. **Network tab > Offline checkbox** — toggle offline, then navigate to a new page to test the fallback

To unregister the service worker after testing, use Application > Service Workers > Unregister in DevTools.

## Adding to a New App

Run the workspace generator:

```bash
pnpm nx g @nihongo-gato/workspace-plugin:app-pwa --name=<app>
```

This scaffolds all PWA files and patches `next.config.js`, `tsconfig.json`, and the root layout. All steps are idempotent (safe to re-run).

The generator:

1. Creates `src/app/sw.ts` (service worker source)
2. Creates `src/app/manifest.ts` (web app manifest)
3. Creates `~offline/page.tsx` (under `[lang]/` if i18n is detected, otherwise at app root)
4. Patches `next.config.js` with the `withSerwist` plugin
5. Adds `@serwist/next/typings`, `webworker` lib, and `public/sw.js` exclude to `tsconfig.json`
6. Adds PWA metadata (`appleWebApp`, `viewport.themeColor`) to the root layout

## Caveats

- The `public/sw.js` and `public/swe-worker-*.js` files are generated at build time and gitignored — do not edit them manually
- The `revision` field in `additionalPrecacheEntries` uses the current git HEAD, so the offline page cache is busted on every new commit
- Including both `"dom"` and `"webworker"` in tsconfig `lib` can cause type conflicts for globals like `fetch` — this is acceptable since the SW file is compiled separately by webpack
