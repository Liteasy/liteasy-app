# Repository Guidelines

This file is the working agreement for everyone — human or AI agent — changing this
repository. Read it before editing. For user-facing documentation start at
[`README.md`](README.md).

## Scope and structure

`liteasy-app` is the open-source client workspace. The cloud backend is closed source and
lives in a separate private repository; do not add server implementations, deployment
manifests or service credentials here.

```text
apps/desktop/          Tauri + React + TypeScript desktop workbench (src/app, src-tauri)
apps/mobile/           Android client (Tauri + TypeScript, src-tauri/gen/android)
extensions/browser/    Liteasy Connector browser extension
packages/              Shared client domain packages and generated schemas
services/review-mcp/   Read-only MCP server for explicitly shared review snapshots
fixtures/              Stable, non-personal test fixtures
assets/brand/          Brand assets used by packaging
docs/                  Architecture, development, testing and release documentation
.github/               Workflows, composite actions and CI helper scripts
```

- Directory names use lowercase `kebab-case`; product domains keep stable names.
- Do not add vague directories such as `misc/`, `temp/`, `new/`, `final/` or `backup2/`.
- Generated output (`dist/`, `target/`, `test-results/`, `node_modules/`) is never
  committed. See `.gitignore`.

## Architecture rules

- **Desktop dependency direction:** `layout → controllers → features → shared types or
  clients`. `AppShell` only composes; cross-module behaviour goes into
  `src/app/controllers/`; feature code never imports `layout` or `AppShell`.
- **Packages are protocol and domain code.** `packages/*` must not import from `apps/*`.
  Apps consume packages through their public entry points. Generated
  `packages/shared/*.schema.json` files are versioned and must stay in sync with their
  generators.
- **Mobile** shares domain code through `packages/`, never by importing desktop sources.
- **Review MCP** reads user-shared snapshots only and never writes back to the desktop
  app or the cloud.
- **Connector** stores collected data in browser-local storage and exchanges it through
  explicit file export; it does not assume automatic sync with the desktop app.
- All UI copy, icons and tokens follow the Fluent 2 baseline described in
  `apps/desktop/README.md`: `@fluentui/react-components` and `@fluentui/react-icons`,
  icon-first activity bars, 4–8 px radii, accessible names and tooltips on icon buttons,
  and status never conveyed by colour alone.

## Code and naming

- TypeScript: two-space indent, double quotes, semicolons. React components use
  `PascalCase`; hooks use `useThing`; other files and functions use `camelCase`.
- Rust: `rustfmt`; keep `Cargo.lock` in sync and run Cargo with `--locked`.
- File and import casing must match the on-disk names on every OS. Never rename files by
  case only; use a temporary name.
- Prefer small modules with explicit exports. When a function or component is shared by
  two features, move it to the right shared package rather than importing across features.

## Commands

Run commands from the stated directory; Node version comes from
`apps/desktop/.nvmrc` (`22.23.2`).

| Area | Install | Develop | Verify |
| --- | --- | --- | --- |
| `apps/desktop` | `npm ci` | `npm run dev` (local-only profile) or `npm run dev:desktop` (Vite only) | `npm test`, `npm run ci:smoke`, `npm run build`, `npm run ci:contracts` |
| `apps/mobile` | `npm ci` | `npm run dev` (browser preview) | `npm test`, `npm run build` |
| `extensions/browser` | `npm ci` | — | `npm test`, `npm run build` |
| `services/review-mcp` | `npm ci` | — | `npm test` |

Rust host (from `apps/desktop`):

```bash
cargo check --locked --all-targets --no-default-features --manifest-path src-tauri/Cargo.toml
npm run build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

CI helpers (from the repository root):

```bash
bash .github/scripts/lint-workflows.sh
node --test .github/scripts/*.test.mjs
```

## Testing expectations

- Desktop tests live in `apps/desktop/src/tests/`, named `*.test.ts(x)`.
  `AppShell.test.tsx` keeps only smoke and critical integration paths. Browser tests live
  in `src/tests/browser/` and use Playwright.
- Service tests use the Node test runner beside their module, named `*.test.mjs`.
- Stable fixture data belongs in `fixtures/`; generated run output is never committed.
- Choose the smallest sufficient verification:

| Change | Minimum verification before push |
| --- | --- |
| Docs only | `git diff --check`; check that referenced paths and commands exist |
| Desktop code, tests, assets, dependencies or config | affected tests, `npm run ci:smoke`, `npm run build`; on a clean commit `npm run ci:contracts` |
| Rust host | affected Rust tests plus `cargo check --locked --all-targets --no-default-features --manifest-path src-tauri/Cargo.toml` |
| Workflows, composite actions or CI scripts | `bash .github/scripts/lint-workflows.sh` and `node --test .github/scripts/*.test.mjs`, then affected checks |
| Installer delivery | all of the above, then a full Windows Installer workflow run |

- Do not add `[windows-installer]` to ordinary commits. It triggers the full Windows
  installer pipeline and belongs only on the final commit of an installer delivery.
- `check-clean` rejects staged, unstaged and untracked changes. Commit intended changes
  first, then run it on the clean commit.
- When changing a shared component's text, interaction or callback, search for the old
  text and all callers with `rg` and update integration tests, not only same-name tests.
- Never delete assertions or skip tests to hide a failure. If a check cannot run locally,
  say exactly what was not verified and why.

## Generated files and versions

- `packages/shared/*.schema.json` are generated with LF endings (enforced by
  `.gitattributes`). After changing a schema or generator, regenerate and commit the
  result; regenerating again must produce no diff.
- Desktop version bumps update, in one commit: `apps/desktop/package.json`,
  `package-lock.json` (root and root package entry), `src-tauri/Cargo.toml`,
  `src-tauri/Cargo.lock` (application package), and `src-tauri/tauri.conf.json`.
- Use `npm ci` and `cargo --locked`; upgrade dependencies only when the task calls for it.

## Branches, commits and pull requests

- Do not create branches or worktrees on your own initiative when working with a user;
  confirm the branch name and purpose first. Never force-push shared branches.
- Commits use short imperative subjects with optional `feat:`, `fix:`, `docs:`, `test:`,
  `refactor:` prefixes. Sign off with `git commit -s`.
- PRs state the user-visible change, reproduction/verification steps, test results,
  compatibility impact and anything left unverified. Keep one reviewable change per PR.
- Report skipped checks and remaining risks plainly. Never describe a Linux check or a
  development-mode compile as a verified Windows installer.
