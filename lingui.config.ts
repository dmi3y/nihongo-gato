import { defineConfig } from '@lingui/cli';
import { formatter } from '@lingui/format-po';

export default defineConfig({
  sourceLocale: 'en',
  locales: ['en', 'ja', 'ru'],
  catalogs: [
    {
      path: '<rootDir>/apps/suimasen/src/locales/{locale}/messages',
      include: ['<rootDir>/apps/suimasen/src'],
    },
  ],
  format: formatter({ lineNumbers: false }),
  compileNamespace: 'ts',
});
