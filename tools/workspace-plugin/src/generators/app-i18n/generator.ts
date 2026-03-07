import { Tree, formatFiles } from '@nx/devkit';

interface AppI18nSchema {
  name: string;
}

const LOCALES = ['en', 'ja', 'ru'] as const;

const EMPTY_PO_TEMPLATE = (locale: string) =>
  `msgid ""
msgstr ""
"MIME-Version: 1.0\\n"
"Content-Type: text/plain; charset=utf-8\\n"
"Content-Transfer-Encoding: 8bit\\n"
"X-Generator: @lingui/cli\\n"
"Language: ${locale}\\n"
`;

const I18N_TS_TEMPLATE = `import { createGetI18nInstance, type Locale } from '@nihongo-gato/i18n';

export const getI18nInstance = createGetI18nInstance(async (locale: Locale) => {
  const { messages } = await import(\`./locales/\${locale}/messages.ts\`);
  return messages;
});
`;

const MIDDLEWARE_TEMPLATE = `import { NextRequest, NextResponse } from 'next/server';

const LOCALES = ['en', 'ja', 'ru'] as const;
const DEFAULT_LOCALE = 'en';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasLocale = LOCALES.some(
    (locale) => pathname.startsWith(\`/\${locale}/\`) || pathname === \`/\${locale}\`
  );

  if (hasLocale) return;

  request.nextUrl.pathname = \`/\${DEFAULT_LOCALE}\${pathname}\`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: ['/((?!_next|api|favicon.ico).*)'],
};
`;

const LANG_LAYOUT_TEMPLATE = `import { setI18n } from '@lingui/react/server';
import { LinguiClientProvider, LOCALES, type Locale } from '@nihongo-gato/i18n';
import { getI18nInstance } from '@/i18n';

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const i18n = await getI18nInstance(lang);
  setI18n(i18n);

  return (
    <LinguiClientProvider
      initialLocale={lang}
      initialMessages={i18n.messages}
    >
      {children}
    </LinguiClientProvider>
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

export default async function appI18nGenerator(tree: Tree, schema: AppI18nSchema) {
  const appRoot = `apps/${schema.name}`;
  const appSrcRoot = `${appRoot}/src`;

  if (!tree.exists(appRoot)) {
    throw new Error(
      `App "${schema.name}" not found at ${appRoot}. Make sure the app exists before running this generator.`
    );
  }

  // 1. Create i18n.ts
  writeIfMissing(tree, `${appSrcRoot}/i18n.ts`, I18N_TS_TEMPLATE);

  // 2. Create locale catalog files
  for (const locale of LOCALES) {
    writeIfMissing(tree, `${appSrcRoot}/locales/${locale}/messages.po`, EMPTY_PO_TEMPLATE(locale));
  }

  // 3. Create middleware (include PWA exclusions if PWA is already set up)
  const hasPwa = tree.exists(`${appSrcRoot}/app/sw.ts`);
  const middlewareTemplate = hasPwa
    ? MIDDLEWARE_TEMPLATE.replace(
        'favicon.ico',
        'favicon.ico|icons|manifest.webmanifest|sw.js|swe-worker'
      )
    : MIDDLEWARE_TEMPLATE;
  writeIfMissing(tree, `${appSrcRoot}/middleware.ts`, middlewareTemplate);

  // 4. Create [lang]/layout.tsx
  writeIfMissing(tree, `${appSrcRoot}/app/[lang]/layout.tsx`, LANG_LAYOUT_TEMPLATE);

  // 5. Update next.config.js — add swcPlugins if not present
  const nextConfigPath = `${appRoot}/next.config.js`;
  if (tree.exists(nextConfigPath)) {
    let nextConfig = tree.read(nextConfigPath, 'utf-8')!;
    if (nextConfig.includes('@lingui/swc-plugin')) {
      console.log(`⏭ ${nextConfigPath} already has @lingui/swc-plugin, skipping.`);
    } else {
      nextConfig = nextConfig.replace(
        /nx:\s*\{\}/,
        `nx: {},\n  experimental: {\n    swcPlugins: [['@lingui/swc-plugin', {}]],\n  }`
      );
      tree.write(nextConfigPath, nextConfig);
      console.log(`✅ Added @lingui/swc-plugin to ${nextConfigPath}`);
    }
  } else {
    console.warn(`⚠️ ${nextConfigPath} not found. Add swcPlugins manually.`);
  }

  // 6. Update lingui.config.ts — add catalog entry
  const linguiConfigPath = 'lingui.config.ts';
  if (tree.exists(linguiConfigPath)) {
    let config = tree.read(linguiConfigPath, 'utf-8')!;
    const catalogEntry = `    {\n      path: '<rootDir>/apps/${schema.name}/src/locales/{locale}/messages',\n      include: ['<rootDir>/apps/${schema.name}/src'],\n    }`;

    if (config.includes(`apps/${schema.name}/src/locales`)) {
      console.log(`⏭ lingui.config.ts already has a catalog for "${schema.name}", skipping.`);
    } else {
      config = config.replace(
        /(\n  ],\n  format:)/,
        `\n${catalogEntry},$1`
      );
      tree.write(linguiConfigPath, config);
      console.log(`✅ Added catalog entry for "${schema.name}" to lingui.config.ts`);
    }
  } else {
    console.warn(`⚠️ lingui.config.ts not found. Add the catalog entry manually.`);
  }

  await formatFiles(tree);
}
