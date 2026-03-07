//@ts-check

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { composePlugins, withNx } = require('@nx/next');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { execSync } = require('child_process');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const withSerwistInit = require('@serwist/next').default;

const revision =
  execSync('git rev-parse HEAD', { encoding: 'utf-8' }).trim() ||
  crypto.randomUUID();

const withSerwist = withSerwistInit({
  swSrc: 'src/app/sw.ts',
  swDest: 'public/sw.js',
  additionalPrecacheEntries: [{ url: '/~offline', revision }],
  disable: process.env.NODE_ENV === 'development',
});

/**
 * @type {import('@nx/next/plugins/with-nx').WithNxOptions}
 **/
const nextConfig = {
  // Use this to set Nx-specific options
  // See: https://nx.dev/recipes/next/next-config-setup
  nx: {},
  experimental: {
    swcPlugins: [['@lingui/swc-plugin', {}]],
  },
};

const plugins = [
  // Add more Next.js plugins to this list if needed.
  withNx,
  withSerwist,
];

module.exports = composePlugins(...plugins)(nextConfig);
