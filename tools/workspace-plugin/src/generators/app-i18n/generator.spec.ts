import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { Tree } from '@nx/devkit';
import appI18nGenerator from './generator';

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
  tree.write(`${root}/src/app/page.tsx`, `export default function Page() { return <div />; }`);
}

function scaffoldLinguiConfig(tree: Tree) {
  tree.write(
    'lingui.config.ts',
    `import { defineConfig } from '@lingui/cli';
import { formatter } from '@lingui/format-po';

export default defineConfig({
  sourceLocale: 'en',
  locales: ['en', 'ja', 'ru'],
  catalogs: [
  ],
  format: formatter({ lineNumbers: false }),
  compileNamespace: 'ts',
});
`
  );
}

describe('app-i18n generator', () => {
  let tree: Tree;

  beforeEach(() => {
    tree = createTreeWithEmptyWorkspace();
  });

  it('should throw if app does not exist', async () => {
    await expect(appI18nGenerator(tree, { name: 'nope' })).rejects.toThrow(
      'App "nope" not found'
    );
  });

  it('should create i18n.ts', async () => {
    scaffoldApp(tree, 'demo');
    scaffoldLinguiConfig(tree);
    await appI18nGenerator(tree, { name: 'demo' });

    const content = tree.read('apps/demo/src/i18n.ts', 'utf-8');
    expect(content).toContain('createGetI18nInstance');
  });

  it('should create locale .po files for en, ja, ru', async () => {
    scaffoldApp(tree, 'demo');
    scaffoldLinguiConfig(tree);
    await appI18nGenerator(tree, { name: 'demo' });

    for (const locale of ['en', 'ja', 'ru']) {
      const po = tree.read(`apps/demo/src/locales/${locale}/messages.po`, 'utf-8');
      expect(po).toContain(`"Language: ${locale}\\n"`);
    }
  });

  it('should create middleware.ts', async () => {
    scaffoldApp(tree, 'demo');
    scaffoldLinguiConfig(tree);
    await appI18nGenerator(tree, { name: 'demo' });

    const content = tree.read('apps/demo/src/middleware.ts', 'utf-8');
    expect(content).toContain('LOCALES');
    expect(content).toContain('NextResponse.redirect');
  });

  it('should create [lang]/layout.tsx', async () => {
    scaffoldApp(tree, 'demo');
    scaffoldLinguiConfig(tree);
    await appI18nGenerator(tree, { name: 'demo' });

    const content = tree.read('apps/demo/src/app/[lang]/layout.tsx', 'utf-8');
    expect(content).toContain('LinguiClientProvider');
    expect(content).toContain('generateStaticParams');
  });

  it('should add swcPlugins to next.config.js', async () => {
    scaffoldApp(tree, 'demo');
    scaffoldLinguiConfig(tree);
    await appI18nGenerator(tree, { name: 'demo' });

    const content = tree.read('apps/demo/next.config.js', 'utf-8');
    expect(content).toContain('@lingui/swc-plugin');
  });

  it('should add catalog entry to lingui.config.ts', async () => {
    scaffoldApp(tree, 'demo');
    scaffoldLinguiConfig(tree);
    await appI18nGenerator(tree, { name: 'demo' });

    const content = tree.read('lingui.config.ts', 'utf-8');
    expect(content).toContain('apps/demo/src/locales');
  });

  it('should include PWA exclusions in middleware when sw.ts exists', async () => {
    scaffoldApp(tree, 'demo');
    scaffoldLinguiConfig(tree);
    tree.write('apps/demo/src/app/sw.ts', '// service worker');
    await appI18nGenerator(tree, { name: 'demo' });

    const content = tree.read('apps/demo/src/middleware.ts', 'utf-8');
    expect(content).toContain('manifest.webmanifest');
    expect(content).toContain('sw.js');
  });

  it('should not include PWA exclusions in middleware when no sw.ts', async () => {
    scaffoldApp(tree, 'demo');
    scaffoldLinguiConfig(tree);
    await appI18nGenerator(tree, { name: 'demo' });

    const content = tree.read('apps/demo/src/middleware.ts', 'utf-8');
    expect(content).not.toContain('manifest.webmanifest');
  });

  describe('idempotency', () => {
    it('should skip existing files on second run', async () => {
      scaffoldApp(tree, 'demo');
      scaffoldLinguiConfig(tree);
      await appI18nGenerator(tree, { name: 'demo' });

      const i18nBefore = tree.read('apps/demo/src/i18n.ts', 'utf-8');
      const middlewareBefore = tree.read('apps/demo/src/middleware.ts', 'utf-8');

      await appI18nGenerator(tree, { name: 'demo' });

      expect(tree.read('apps/demo/src/i18n.ts', 'utf-8')).toBe(i18nBefore);
      expect(tree.read('apps/demo/src/middleware.ts', 'utf-8')).toBe(middlewareBefore);
    });

    it('should not duplicate swcPlugins in next.config.js', async () => {
      scaffoldApp(tree, 'demo');
      scaffoldLinguiConfig(tree);
      await appI18nGenerator(tree, { name: 'demo' });
      await appI18nGenerator(tree, { name: 'demo' });

      const content = tree.read('apps/demo/next.config.js', 'utf-8')!;
      const matches = content.match(/@lingui\/swc-plugin/g);
      expect(matches).toHaveLength(1);
    });

    it('should not duplicate catalog entry in lingui.config.ts', async () => {
      scaffoldApp(tree, 'demo');
      scaffoldLinguiConfig(tree);
      await appI18nGenerator(tree, { name: 'demo' });
      await appI18nGenerator(tree, { name: 'demo' });

      const content = tree.read('lingui.config.ts', 'utf-8')!;
      const matches = content.match(/apps\/demo\/src\/locales/g);
      expect(matches).toHaveLength(1);
    });
  });

  it('should warn when next.config.js is missing', async () => {
    scaffoldApp(tree, 'demo');
    scaffoldLinguiConfig(tree);
    tree.delete('apps/demo/next.config.js');
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation();

    await appI18nGenerator(tree, { name: 'demo' });

    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('next.config.js not found')
    );
    warnSpy.mockRestore();
  });

  it('should warn when lingui.config.ts is missing', async () => {
    scaffoldApp(tree, 'demo');
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation();

    await appI18nGenerator(tree, { name: 'demo' });

    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('lingui.config.ts not found')
    );
    warnSpy.mockRestore();
  });
});
