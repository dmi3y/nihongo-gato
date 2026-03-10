# Add new projects

While you could add new projects to your workspace manually, you might want to leverage [Nx plugins](https://nx.dev/concepts/nx-plugins?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) and their [code generation](https://nx.dev/features/generate-code?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) feature.

1. Use the plugin's generator to create new projects.

   To generate a new application, use:

   ```sh
   pnpm nx g @nx/next:app demo
   ```

   To generate a new library, use:

   ```sh
   pnpm nx g @nx/react:lib mylib
   ```

2. If the app needs i18n, scaffold the Lingui setup:

   ```sh
   pnpm nx g @nihongo-gato/workspace-plugin:app-i18n --name=demo
   ```

   This creates `i18n.ts`, locale catalogs, middleware, `[lang]/layout.tsx`, adds the SWC plugin to `next.config.js`, and registers the app in `lingui.config.ts`. All steps are idempotent — existing files are skipped.

   See [internalization](./internalization.md) for usage details.

3. If the app needs PWA support (service worker, offline fallback, web manifest):

   ```sh
   pnpm nx g @nihongo-gato/workspace-plugin:app-pwa --name=demo
   ```

   This creates `sw.ts`, `manifest.ts`, `~offline/page.tsx`, copies default icons, patches `next.config.js` with the Serwist plugin, updates `tsconfig.json`, adds favicon links and viewport to the root layout, and adds PWA metadata to `[lang]/layout.tsx` (or root layout if no i18n). If i18n middleware exists, it adds the necessary exclusions. All steps are idempotent.

   See [serwist-for-pwa](./serwist-for-pwa.md) for details.

4. If the app needs a Vercel project (managed via Terraform) follow [this](./vercel-deployments.md) instruction.

You can use `pnpm nx list` to get a list of installed plugins. Then, run `pnpm nx list <plugin-name>` to learn about more specific capabilities of a particular plugin. Alternatively, [install Nx Console](https://nx.dev/getting-started/editor-setup?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) to browse plugins and generators in your IDE.

[Learn more about Nx plugins &raquo;](https://nx.dev/concepts/nx-plugins?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) | [Browse the plugin registry &raquo;](https://nx.dev/plugin-registry?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
