import * as path from 'path';
import { Tree, formatFiles, generateFiles } from '@nx/devkit';

interface AppPwaSchema {
  name: string;
}

const SW_TEMPLATE = `import { defaultCache } from '@serwist/next/worker';
import type { PrecacheEntry, SerwistGlobalConfig } from 'serwist';
import { Serwist } from 'serwist';

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: defaultCache,
  fallbacks: {
    entries: [
      {
        url: '/~offline',
        matcher({ request }) {
          return request.destination === 'document';
        },
      },
    ],
  },
});

serwist.addEventListeners();
`;

const MANIFEST_TEMPLATE = (name: string) =>
  `import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '${name}',
    short_name: '${name}',
    description: '',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#ffffff',
    icons: [
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
`;

const OFFLINE_PAGE_TEMPLATE = `import { Title, Text, Container } from '@mantine/core';

export default function OfflinePage() {
  return (
    <Container size="sm" py="xl">
      <Title order={1}>You are offline</Title>
      <Text mt="md" c="dimmed">
        Please check your internet connection and try again.
      </Text>
    </Container>
  );
}
`;

function writeIfMissing(tree: Tree, filePath: string, content: string) {
  if (tree.exists(filePath)) {
    console.log(`⏭ ${filePath} already exists, skipping.`);
    return false;
  }
  tree.write(filePath, content);
  console.log(`✅ Created ${filePath}`);
  return true;
}

export default async function appPwaGenerator(
  tree: Tree,
  schema: AppPwaSchema
) {
  const appRoot = `apps/${schema.name}`;
  const appSrcRoot = `${appRoot}/src`;

  if (!tree.exists(appRoot)) {
    throw new Error(
      `App "${schema.name}" not found at ${appRoot}. Make sure the app exists before running this generator.`
    );
  }

  // 1. Create service worker source
  writeIfMissing(tree, `${appSrcRoot}/app/sw.ts`, SW_TEMPLATE);

  // 2. Create web app manifest
  writeIfMissing(
    tree,
    `${appSrcRoot}/app/manifest.ts`,
    MANIFEST_TEMPLATE(schema.name)
  );

  // 3. Create offline fallback page
  // Detect whether the app uses i18n ([lang] directory)
  const hasI18n = tree.exists(`${appSrcRoot}/app/[lang]`);
  const offlinePath = hasI18n
    ? `${appSrcRoot}/app/[lang]/~offline/page.tsx`
    : `${appSrcRoot}/app/~offline/page.tsx`;
  writeIfMissing(tree, offlinePath, OFFLINE_PAGE_TEMPLATE);

  // 4. Copy default icons to public/icons
  const iconsDir = `${appRoot}/public/icons`;
  if (!tree.exists(`${iconsDir}/icon-192x192.png`)) {
    generateFiles(tree, path.join(__dirname, 'files'), appRoot, {});
    console.log(`✅ Copied default icons to ${iconsDir}`);
  } else {
    console.log(`⏭ ${iconsDir} already has icons, skipping.`);
  }

  // 5. Update next.config.js — add withSerwist plugin
  const nextConfigPath = `${appRoot}/next.config.js`;
  if (tree.exists(nextConfigPath)) {
    let nextConfig = tree.read(nextConfigPath, 'utf-8')!;
    if (nextConfig.includes('@serwist/next')) {
      console.log(
        `⏭ ${nextConfigPath} already has @serwist/next, skipping.`
      );
    } else {
      // Add requires at the top (after existing requires)
      const requireBlock = [
        `// eslint-disable-next-line @typescript-eslint/no-var-requires`,
        `const { execSync } = require('child_process');`,
        `// eslint-disable-next-line @typescript-eslint/no-var-requires`,
        `const withSerwistInit = require('@serwist/next').default;`,
        ``,
        `const revision =`,
        `  execSync('git rev-parse HEAD', { encoding: 'utf-8' }).trim() ||`,
        `  crypto.randomUUID();`,
        ``,
        `const withSerwist = withSerwistInit({`,
        `  swSrc: 'src/app/sw.ts',`,
        `  swDest: 'public/sw.js',`,
        `  additionalPrecacheEntries: [{ url: '/~offline', revision }],`,
        `  disable: process.env.NODE_ENV === 'development',`,
        `});`,
      ].join('\n');

      // Insert after the last top-level require block
      nextConfig = nextConfig.replace(
        /(const { composePlugins, withNx } = require\('@nx\/next'\);)/,
        `$1\n${requireBlock}`
      );

      // Add withSerwist to the plugins array
      nextConfig = nextConfig.replace(
        /withNx,\n]/,
        `withNx,\n  withSerwist,\n]`
      );

      tree.write(nextConfigPath, nextConfig);
      console.log(`✅ Added @serwist/next to ${nextConfigPath}`);
    }
  } else {
    console.warn(
      `⚠️ ${nextConfigPath} not found. Add withSerwist plugin manually.`
    );
  }

  // 6. Update tsconfig.json — add serwist types and webworker lib
  const tsconfigPath = `${appRoot}/tsconfig.json`;
  if (tree.exists(tsconfigPath)) {
    let tsconfig = tree.read(tsconfigPath, 'utf-8')!;
    let modified = false;

    if (!tsconfig.includes('@serwist/next/typings')) {
      if (tsconfig.includes('"types"')) {
        tsconfig = tsconfig.replace(
          /"types":\s*\[/,
          `"types": ["@serwist/next/typings", `
        );
      } else {
        tsconfig = tsconfig.replace(
          /"compilerOptions":\s*\{/,
          `"compilerOptions": {\n    "types": ["@serwist/next/typings"],`
        );
      }
      modified = true;
    }

    if (!tsconfig.includes('"webworker"')) {
      tsconfig = tsconfig.replace(/"esnext"/, `"esnext",\n      "webworker"`);
      modified = true;
    }

    if (!tsconfig.includes('"public/sw.js"')) {
      tsconfig = tsconfig.replace(
        /("exclude":\s*\[)/,
        `$1\n    "public/sw.js",`
      );
      modified = true;
    }

    if (modified) {
      tree.write(tsconfigPath, tsconfig);
      console.log(`✅ Updated ${tsconfigPath} with serwist types`);
    } else {
      console.log(`⏭ ${tsconfigPath} already configured, skipping.`);
    }
  } else {
    console.warn(
      `⚠️ ${tsconfigPath} not found. Add serwist types manually.`
    );
  }

  // 7. Update middleware matcher — add PWA exclusions (if i18n middleware exists)
  const middlewarePath = `${appSrcRoot}/middleware.ts`;
  if (tree.exists(middlewarePath)) {
    let middleware = tree.read(middlewarePath, 'utf-8')!;
    if (middleware.includes('manifest.webmanifest')) {
      console.log(`⏭ ${middlewarePath} already has PWA exclusions, skipping.`);
    } else if (middleware.includes('matcher')) {
      middleware = middleware.replace(
        /favicon\.ico/,
        'favicon.ico|icons|manifest.webmanifest|sw.js|swe-worker'
      );
      tree.write(middlewarePath, middleware);
      console.log(`✅ Updated ${middlewarePath} with PWA exclusions`);
    }
  }

  // 8. Update root layout — add viewport and favicon links
  const rootLayoutPath = `${appSrcRoot}/app/layout.tsx`;
  if (tree.exists(rootLayoutPath)) {
    let rootLayout = tree.read(rootLayoutPath, 'utf-8')!;
    let rootModified = false;

    // Add Viewport import and export
    if (!rootLayout.includes('Viewport')) {
      rootLayout = rootLayout.replace(
        /import/,
        `import type { Viewport } from 'next';\n\nimport`
      );
      rootModified = true;
    }
    if (!rootLayout.includes('export const viewport')) {
      rootLayout = rootLayout.replace(
        /export default function/,
        `export const viewport: Viewport = {\n  themeColor: '#ffffff',\n};\n\nexport default function`
      );
      rootModified = true;
    }

    // Add favicon links to <head>
    if (!rootLayout.includes('apple-touch-icon')) {
      rootLayout = rootLayout.replace(
        /(<ColorSchemeScript\s*\/>)/,
        `$1\n        <link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32x32.png" />\n        <link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon-16x16.png" />\n        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />`
      );
      rootModified = true;
    }

    if (rootModified) {
      tree.write(rootLayoutPath, rootLayout);
      console.log(`✅ Updated ${rootLayoutPath} with viewport and favicon links`);
    } else {
      console.log(`⏭ ${rootLayoutPath} already configured, skipping.`);
    }
  }

  // 9. Add PWA metadata to [lang]/layout.tsx (if i18n) or root layout
  const metadataLayoutPath = hasI18n
    ? `${appSrcRoot}/app/[lang]/layout.tsx`
    : rootLayoutPath;
  if (tree.exists(metadataLayoutPath)) {
    let layout = tree.read(metadataLayoutPath, 'utf-8')!;
    if (layout.includes('appleWebApp')) {
      console.log(`⏭ ${metadataLayoutPath} already has PWA metadata, skipping.`);
    } else {
      // Add Metadata import
      if (!layout.includes('Metadata')) {
        layout = layout.replace(
          /import/,
          `import type { Metadata } from 'next';\n\nimport`
        );
      }

      // Add metadata export
      if (!layout.includes('export const metadata')) {
        const metadataBlock = [
          `export const metadata: Metadata = {`,
          `  title: '${schema.name}',`,
          `  description: '',`,
          `  applicationName: '${schema.name}',`,
          `  appleWebApp: {`,
          `    capable: true,`,
          `    statusBarStyle: 'default',`,
          `    title: '${schema.name}',`,
          `  },`,
          `};`,
        ].join('\n');
        layout = layout.replace(
          /export default/,
          `${metadataBlock}\n\nexport default`
        );
      } else {
        // Add appleWebApp to existing metadata
        layout = layout.replace(
          /(description:\s*'[^']*',?)/,
          `$1\n  applicationName: '${schema.name}',\n  appleWebApp: {\n    capable: true,\n    statusBarStyle: 'default',\n    title: '${schema.name}',\n  },`
        );
      }

      tree.write(metadataLayoutPath, layout);
      console.log(`✅ Updated ${metadataLayoutPath} with PWA metadata`);
    }
  }

  await formatFiles(tree);
}
