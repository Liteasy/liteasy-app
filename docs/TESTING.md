# Testing guide

Pick the smallest set of checks that covers your change, then widen it when the change
crosses module boundaries. Report exactly what you ran and what you could not run.

## Test pyramid

| Layer | Where | Command |
| --- | --- | --- |
| Static checks | `apps/desktop` | `npm run ci:smoke` (module casing, Tauri resources, i18n) |
| Unit & component tests | `apps/desktop/src/tests/*.test.ts(x)` | `npm run test` (Vitest) |
| Contract checks | `apps/desktop` | `npm run ci:contracts` (on a clean commit) |
| Browser/UI tests | `apps/desktop/src/tests/browser/*.browser.spec.ts` | `npm run ci:ui-browser` |
| Rust host tests | `apps/desktop/src-tauri` | `cargo test --locked --manifest-path src-tauri/Cargo.toml` |
| Mobile | `apps/mobile` | `npm test`, `npm run build`, browser specs via `npm run test:browser` |
| Connector | `extensions/browser` | `npm test`, `npm run build` |
| Review MCP | `services/review-mcp` | `npm test` |
| CI helpers | repository root | `node --test .github/scripts/*.test.mjs` |

## Desktop quick verification

```bash
cd apps/desktop
npm test
npm run ci:smoke
npm run build
```

`npm run build` runs `verify:tauri-resources`, regenerates the visualization/object/
resource schemas, type-checks with `tsc`, builds with Vite and verifies production assets.

On a clean commit (after `git add` + `git commit`), run the contract gate:

```bash
npm run ci:contracts
```

It verifies tracked Tauri resources, regenerates schemas, runs `tsc --noEmit` and checks
with `.github/scripts/check-clean.mjs` that `package-lock.json`, `src-tauri/Cargo.lock`
and `packages/shared` have no residual changes.

## Rust host

```bash
cd apps/desktop
cargo check --locked --all-targets --no-default-features --manifest-path src-tauri/Cargo.toml
npm run build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

The default-feature test run embeds the real frontend, so build it first.

## Focused UI/browser checks

```bash
cd apps/desktop
npx playwright install chromium            # once
npm run ci:ui                              # UI boundary + component suites
npm run ci:ui-browser                      # Playwright browser suites
```

When you change a shared component's copy, interaction or callbacks, search the whole
module for the old text (`rg "old text" apps/desktop`) and run every affected suite.

## Module-specific notes

- **Mobile**: `npm test` runs Vitest; `npm run build` type-checks and bundles. Android
  instrumentation and real-device acceptance are separate from browser preview and CI
  compile checks — see [`apps/mobile/README.md`](../apps/mobile/README.md).
- **Connector**: `npm test` runs Node tests for reading/notes/whiteboard and `tsx` tests
  for extension code; `npm run test:browser` runs Playwright extension tests.
- **Review MCP**: `npm test` uses the Node test runner and covers the read-only tool
  surface and pagination protocol.
- **Workflows**: after touching `.github/workflows`, `.github/actions` or
  `.github/scripts`:

  ```bash
  bash .github/scripts/lint-workflows.sh
  node --test .github/scripts/*.test.mjs
  ```

## Fixtures

Stable, non-personal fixtures live in `fixtures/`. Tests resolve them relative to the
module directory. Do not add personal papers, chat exports, user databases or real API
responses to fixtures; generate or synthesise minimal data instead.

## Continuous integration

`Desktop CI` (`.github/workflows/desktop-ci.yml`) runs on every push and pull request:

1. `policy` decides whether an installer was requested via `[windows-installer]` in the
   pushed head commit, a PR label or `workflow_dispatch`.
2. `desktop-frontend.yml` runs on Ubuntu: install with `npm ci`, smoke checks, tests,
   build and optionally full tests and browser suites.
3. `desktop-windows.yml` runs on Windows: Rust compile check for ordinary pushes, or
   Release build, Rust tests, NSIS packaging, install-and-launch smoke test and artifact
   upload when an installer is requested.

`Mobile Android` runs when mobile or shared package files change. A manual
`windows-installer.yml` run builds an installer from any branch.
