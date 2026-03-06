## Versioning (Nx Release)

Uses Nx Release with version plans (changeset-like files) and conventional commits.

- Only `apps/*` are versioned (e2e and libs are excluded)
- **Independent versioning**: each app has its own version (not locked together)
- Current version is read from `package.json` on disk
- Conventional commits + version plan files both contribute to version bumps
- Per-project changelogs in `apps/<name>/CHANGELOG.md` (no workspace-level changelog)

### Commands

```bash
pnpm nx release plan              # Create a version plan file (interactive)
pnpm nx release plan:check        # Verify version plans exist for changed projects
pnpm nx release --dry-run         # Preview release
pnpm nx release                   # Bump versions, generate changelog, commit, tag
pnpm nx release --first-release   # First release (no prior tags)
```

### CI/CD (batched Release PR)

- **PR check**: `nx release plan:check` runs in CI to enforce version plans on PRs
- **On merge to main**: Workflow runs `nx release version` + `nx release changelog`, creates/updates a `release/next` PR with the bumped versions and changelog
- **On release PR merge**: Workflow creates per-app git tags (e.g. `suimasen@0.1.0`)
- Release PR title contains `Version Bumps and Change Log Updates` (used to distinguish release merges from feature merges)
- After release PR merge, the `release` branch is cleaned up automatically

### Version plan files

Stored in `.nx/version-plans/` as markdown with YAML front matter:

```md
---
suimasen: minor
---

Description of changes for CHANGELOG.md
```
