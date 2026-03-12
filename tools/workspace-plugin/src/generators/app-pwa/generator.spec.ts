import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { Tree } from '@nx/devkit';
import appPwaGenerator from './generator';

/** Minimal Next.js app scaffold. */
function scaffoldApp(tree: Tree, name: string) {
  const root = `apps/${name}`;
  tree.write(`${root}/project.json`, JSON.stringify({ name }));
  tree.write(
    `${root}/next.config.js`,
    `//@ts-check
const { composePlugins, withNx } = require('@nx/next');

const nextConfig = {
  nx: {},
};

const plugins = [
  withNx,
];

module.exports = composePlugins(...plugins)(nextConfig);
`
  );
  tree.write(
    `${root}/tsconfig.json`,
    JSON.stringify(
      {
        extends: '../../tsconfig.base.json',
        compilerOptions: {
          jsx: 'preserve',
          lib: ['dom', 'dom.iterable', 'esnext'],
          types: [],
        },
        include: ['src/**/*.ts', 'src/**/*.tsx'],
        exclude: ['out-tsc', 'dist', 'node_modules'],
      },
      null,
      2
    )
  );
  tree.write(
    `${root}/src/app/layout.tsx`,
    `import { ColorSchemeScript } from '@mantine/core';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <head>
        <ColorSchemeScript />
      </head>
      <body>{children}</body>
    </html>
  );
}
`
  );
  tree.write(
    `${root}/src/app/page.tsx`,
    `export default function Page() { return <div />; }`
  );
}

describe('app-pwa generator', () => {
  let tree: Tree;

  beforeEach(() => {
    tree = createTreeWithEmptyWorkspace();
  });

  it('should throw if app does not exist', async () => {
    await expect(appPwaGenerator(tree, { name: 'nope' })).rejects.toThrow(
      'App "nope" not found'
    );
  });

  it('should create sw.ts', async () => {
    scaffoldApp(tree, 'demo');
    await appPwaGenerator(tree, { name: 'demo' });

    const content = tree.read('apps/demo/src/app/sw.ts', 'utf-8');
    expect(content).toContain('Serwist');
    expect(content).toContain('defaultCache');
  });

  it('should create manifest.ts with app name', async () => {
    scaffoldApp(tree, 'demo');
    await appPwaGenerator(tree, { name: 'demo' });

    const content = tree.read('apps/demo/src/app/manifest.ts', 'utf-8');
    expect(content).toContain("name: 'demo'");
    expect(content).toContain('MetadataRoute.Manifest');
  });

  it('should create offline page at root when no i18n', async () => {
    scaffoldApp(tree, 'demo');
    await appPwaGenerator(tree, { name: 'demo' });

    expect(tree.exists('apps/demo/src/app/~offline/page.tsx')).toBe(true);
    expect(tree.exists('apps/demo/src/app/[lang]/~offline/page.tsx')).toBe(false);
  });

  it('should create offline page under [lang] when i18n exists', async () => {
    scaffoldApp(tree, 'demo');
    tree.write('apps/demo/src/app/[lang]/layout.tsx', 'export default function LangLayout() {}');
    await appPwaGenerator(tree, { name: 'demo' });

    expect(tree.exists('apps/demo/src/app/[lang]/~offline/page.tsx')).toBe(true);
    expect(tree.exists('apps/demo/src/app/~offline/page.tsx')).toBe(false);
  });

  it('should add withSerwist to next.config.js', async () => {
    scaffoldApp(tree, 'demo');
    await appPwaGenerator(tree, { name: 'demo' });

    const content = tree.read('apps/demo/next.config.js', 'utf-8');
    expect(content).toContain('@serwist/next');
    expect(content).toContain('withSerwist');
    expect(content).toContain('swSrc');
  });

  it('should add serwist types to tsconfig.json', async () => {
    scaffoldApp(tree, 'demo');
    await appPwaGenerator(tree, { name: 'demo' });

    const content = tree.read('apps/demo/tsconfig.json', 'utf-8');
    expect(content).toContain('@serwist/next/typings');
    expect(content).toContain('webworker');
    expect(content).toContain('public/sw.js');
  });

  it('should update middleware with PWA exclusions when middleware exists', async () => {
    scaffoldApp(tree, 'demo');
    tree.write(
      'apps/demo/src/middleware.ts',
      `export const config = {
  matcher: ['/((?!_next|api|favicon.ico).*)'],
};
`
    );
    await appPwaGenerator(tree, { name: 'demo' });

    const content = tree.read('apps/demo/src/middleware.ts', 'utf-8');
    expect(content).toContain('manifest.webmanifest');
    expect(content).toContain('sw.js');
  });

  it('should add viewport export to root layout', async () => {
    scaffoldApp(tree, 'demo');
    await appPwaGenerator(tree, { name: 'demo' });

    const content = tree.read('apps/demo/src/app/layout.tsx', 'utf-8');
    expect(content).toContain('Viewport');
    expect(content).toContain('themeColor');
  });

  it('should add favicon links to root layout', async () => {
    scaffoldApp(tree, 'demo');
    await appPwaGenerator(tree, { name: 'demo' });

    const content = tree.read('apps/demo/src/app/layout.tsx', 'utf-8');
    expect(content).toContain('apple-touch-icon');
    expect(content).toContain('favicon-32x32');
  });

  it('should add PWA metadata to [lang]/layout.tsx when i18n exists', async () => {
    scaffoldApp(tree, 'demo');
    tree.write(
      'apps/demo/src/app/[lang]/layout.tsx',
      `export default function LangLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
`
    );
    await appPwaGenerator(tree, { name: 'demo' });

    const content = tree.read('apps/demo/src/app/[lang]/layout.tsx', 'utf-8');
    expect(content).toContain('appleWebApp');
    expect(content).toContain('Metadata');
  });

  it('should add PWA metadata to root layout when no i18n', async () => {
    scaffoldApp(tree, 'demo');
    await appPwaGenerator(tree, { name: 'demo' });

    const content = tree.read('apps/demo/src/app/layout.tsx', 'utf-8');
    expect(content).toContain('appleWebApp');
  });

  describe('idempotency', () => {
    it('should skip existing files on second run', async () => {
      scaffoldApp(tree, 'demo');
      await appPwaGenerator(tree, { name: 'demo' });

      const swBefore = tree.read('apps/demo/src/app/sw.ts', 'utf-8');

      await appPwaGenerator(tree, { name: 'demo' });

      expect(tree.read('apps/demo/src/app/sw.ts', 'utf-8')).toBe(swBefore);
    });

    it('should not duplicate withSerwist in next.config.js', async () => {
      scaffoldApp(tree, 'demo');
      await appPwaGenerator(tree, { name: 'demo' });
      await appPwaGenerator(tree, { name: 'demo' });

      const content = tree.read('apps/demo/next.config.js', 'utf-8')!;
      const matches = content.match(/@serwist\/next/g);
      expect(matches).toHaveLength(1);
    });

    it('should not duplicate serwist types in tsconfig.json', async () => {
      scaffoldApp(tree, 'demo');
      await appPwaGenerator(tree, { name: 'demo' });
      await appPwaGenerator(tree, { name: 'demo' });

      const content = tree.read('apps/demo/tsconfig.json', 'utf-8')!;
      const matches = content.match(/@serwist\/next\/typings/g);
      expect(matches).toHaveLength(1);
    });

    it('should not duplicate PWA metadata on second run', async () => {
      scaffoldApp(tree, 'demo');
      await appPwaGenerator(tree, { name: 'demo' });
      await appPwaGenerator(tree, { name: 'demo' });

      const content = tree.read('apps/demo/src/app/layout.tsx', 'utf-8')!;
      const matches = content.match(/appleWebApp/g);
      expect(matches).toHaveLength(1);
    });
  });

  it('should warn when next.config.js is missing', async () => {
    scaffoldApp(tree, 'demo');
    tree.delete('apps/demo/next.config.js');
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation();

    await appPwaGenerator(tree, { name: 'demo' });

    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('next.config.js not found')
    );
    warnSpy.mockRestore();
  });

  it('should warn when tsconfig.json is missing', async () => {
    scaffoldApp(tree, 'demo');
    tree.delete('apps/demo/tsconfig.json');
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation();

    await appPwaGenerator(tree, { name: 'demo' });

    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('tsconfig.json not found')
    );
    warnSpy.mockRestore();
  });
});
