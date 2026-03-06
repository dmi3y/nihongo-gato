## Add new projects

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

You can use `pnpm nx list` to get a list of installed plugins. Then, run `pnpm nx list <plugin-name>` to learn about more specific capabilities of a particular plugin. Alternatively, [install Nx Console](https://nx.dev/getting-started/editor-setup?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) to browse plugins and generators in your IDE.

[Learn more about Nx plugins &raquo;](https://nx.dev/concepts/nx-plugins?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) | [Browse the plugin registry &raquo;](https://nx.dev/plugin-registry?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
