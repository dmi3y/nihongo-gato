# ADR 0003: Pin Next.js 15.0.x for Lingui SWC Compatibility

**Status:** accepted  
**Date:** March 12, 2026

## Context

The workspace relies on `@lingui/swc-plugin@5.3.0` for Lingui macro transforms such as `<Trans>`, `t`, and `useLingui`.

The SWC plugin WASM binary must match the `swc_core` ABI used by the installed Next.js version. As of March 2026, no verified compatible plugin version exists for Next.js 15.1+ or 16.x. Newer Next.js versions also introduce Turbopack and SWC integration changes that are not yet covered by the current Lingui plugin release.

Upstream tracking:

- https://github.com/lingui/swc-plugin/issues/179

## Decision

Next.js is pinned to `15.0.x` until Lingui SWC plugin compatibility with a newer Next.js line is verified.

Rules:

- do not upgrade Next.js beyond `15.0.x` by default
- before changing the pinned Next.js version, verify compatibility with the installed `@lingui/swc-plugin`
- treat successful macro transforms as a required validation step for any future Next.js upgrade

## Consequences

Positive:

- Lingui macro transforms remain stable
- build behavior stays predictable across local development and CI
- accidental framework upgrades are less likely to break i18n compilation

Tradeoffs:

- newer Next.js features and fixes may be delayed
- dependency updates require explicit compatibility checks instead of routine bumping
- the workspace must revisit this decision when upstream support changes

This ADR should be superseded once a newer Next.js version is verified to work with the Lingui SWC plugin used by the workspace.

## References

- `@lingui/swc-plugin@5.3.0`
- [package.json](/Users/dmi3y/Developer/Matternet/nihongo-gato/package.json)
- https://github.com/lingui/swc-plugin/issues/179