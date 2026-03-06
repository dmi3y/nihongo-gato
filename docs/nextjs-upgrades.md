## Next.js + SWC Plugin Compatibility

Next.js is pinned to **15.0.x** to maintain compatibility with `@lingui/swc-plugin@5.3.0`.
The SWC plugin is required for Lingui macro transforms (`<Trans>`, `t`, `useLingui`).

**Why not newer Next.js?** The `@lingui/swc-plugin` WASM binary must match the exact
`swc_core` ABI used by Next.js. As of March 2026, no compatible plugin version exists
for Next.js 15.1+ or 16.x due to Turbopack's different SWC integration.

Tracked upstream: https://github.com/lingui/swc-plugin/issues/179

**Do not upgrade Next.js** without first verifying SWC plugin compatibility.
