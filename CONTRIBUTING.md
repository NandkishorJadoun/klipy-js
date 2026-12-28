# Contributing

Please refer to https://github.com/antfu/contribute

## Development

```bash
pnpm install
pnpm run ci
```

`pnpm run ci` runs `lint`, `typecheck`, `knip`, and `test --run` (which builds the package first).

## Releasing

1. Ensure all checks pass on `main`: `pnpm run ci`.
2. Run `pnpm release` (uses `bumpp`) to bump the version, commit, create the `v*` tag, and push.
3. GitHub Actions runs `.github/workflows/release.yml` on the pushed tag:
   - Generates release notes and creates a GitHub Release via `changelogithub`.
   - Runs `prepack` (`pnpm run build`) and publishes to npm with provenance (`id-token: write`).

> Note: npm publishing via GitHub Actions requires either an npm **Trusted Publisher** configured for `NandkishorJadoun/klipy-js` (workflow `release.yml`) or an `NPM_TOKEN` repository secret.
