# Liteasy Desktop

Liteasy Desktop is the main Liteasy workbench: a native application built with
**Tauri 2 (Rust)** and **React + TypeScript + Fluent UI**, designed for reading,
annotating and organizing research literature on Windows, macOS and Linux.

## What lives here

```text
apps/desktop/
├── index.html               Vite entry
├── src/
│   ├── main.tsx             React bootstrap
│   ├── App.tsx              top-level application wiring
│   ├── app/
│   │   ├── layout/          window chrome, activity bar, panels, layout tokens
│   │   ├── controllers/     cross-feature orchestration and workspace state
│   │   ├── features/        vertical feature slices
│   │   ├── shared/          platform clients, i18n, common types
│   │   └── styles/          global styles
│   └── tests/               Vitest unit/component tests, Playwright browser specs
├── src-tauri/               Rust host (commands, local storage, PDF helpers, index)
├── scripts/                 build, schema generation and verification scripts
├── public/                  static assets bundled into the webview
├── package.json             scripts and dependencies (lockfile committed)
└── .nvmrc                   pinned Node.js version (22.23.2)
```

### Feature slices

The workbench is organised by domain: library and collections, PDF and non-PDF reader,
selection lookup ("quick ask"), translation, thin reading, research skills, assistant and
model configuration, notes, boards and mind maps, visualization artifacts, document
export, organizations, forum integration, Zotero import, sync/inbox, settings and help.
Each slice owns its components, state, tests and public entry point.

## Development

Node.js `22.23.2` and Rust `1.98.1` are expected. Install Tauri prerequisites for your OS
first.

```bash
npm ci
```

### Local-only mode (no account, no backend)

```bash
npm run dev
```

`scripts/dev-local.mjs` creates an isolated local profile, generates a local-only Tauri
config and starts the native shell plus Vite. Everything you import stays in that profile
directory; this is the recommended way to try the app or reproduce UI bugs.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Native shell + Vite in an isolated local-only profile |
| `npm run dev:local -- --profile <dir>` | Same, using a specific empty or marked profile directory |
| `npm run dev:local -- --frontend` | Vite only in local-only mode |
| `npm run dev:desktop` | Vite only at `http://127.0.0.1:1420` |
| `npm run tauri -- dev` | Plain Tauri dev (uses the default configuration) |

### Working with Liteasy Cloud

Cloud features (account sign-in, model gateway, organizations, forum) call a Liteasy
environment configured through public build-time variables:

| Variable | Meaning |
| --- | --- |
| `VITE_LITEASY_CLOUD_URL` | Business API base URL |
| `VITE_LITEASY_IDENTITY_URL` | Identity / OIDC issuer URL |
| `VITE_FORUM_API_URL` | Community forum API base URL |
| `VITE_FORUM_WEB_URL` | Community forum web URL |

`VITE_*` values are embedded in the client bundle and must never contain secrets. Model
provider keys entered in Settings are kept in the OS credential store (Windows Credential
Manager / DPAPI, macOS Keychain, Linux Secret Service). In development without an account,
the app also supports a bring-your-own-key mode for configured model providers.

The closed-source development cloud used by the Liteasy team is not part of this
repository. Contributors can use the local-only profile or point the app at a Liteasy
environment they have access to.

## Verification

```bash
npm test                     # Vitest unit/component suite
npm run ci:smoke             # module casing, Tauri resource config, i18n
npm run build                # resource checks, schema generation, tsc, Vite bundle
npm run ci:contracts         # clean-commit gate: tracked resources, generated schemas, lockfiles
npm run ci:ui                # UI boundary checks and component suites
npm run ci:ui-browser        # Playwright browser suites (install Chromium first)
```

Rust host:

```bash
cargo check --locked --all-targets --no-default-features --manifest-path src-tauri/Cargo.toml
npm run build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

`npm run ci:contracts` must run on a clean commit: it calls
`.github/scripts/check-clean.mjs` and fails if regeneration changes tracked files. See
[`docs/TESTING.md`](../../docs/TESTING.md) for the full test strategy.

## Architecture rules

- Dependency direction: `layout → controllers → features → shared types / clients`.
  Features never import `layout` or `AppShell`; cross-feature behaviour belongs in a
  controller.
- UI follows Fluent 2: `@fluentui/react-components` and `@fluentui/react-icons`,
  icon-first activity bars, compact layered panels, 4–8 px radii, light borders and low
  elevation. Icon buttons need accessible names and tooltips; never encode status by
  colour alone.
- Generated contracts under `packages/shared/*.schema.json` are produced by
  `npm run schema:visualization`, `npm run schema:objects` and `npm run schema:resources`.
  Commit regenerated outputs; keep LF line endings.
- Version bumps touch five files together — see [`docs/RELEASE.md`](../../docs/RELEASE.md).

## Releases

GitHub Actions build Windows installers and macOS candidates:

- `.github/workflows/desktop-ci.yml` — policy + frontend checks + Windows verification on
  every push and pull request.
- `.github/workflows/windows-installer.yml` — manual full installer build.
- `.github/workflows/desktop-platform-candidates.yml` — macOS Apple Silicon candidate
  artifacts (temporary signing; not a substitute for Developer ID signing and
  notarization).
- `.github/workflows/mobile-android.yml` — Android checks for `apps/mobile`.

Ordinary commits do not carry the `[windows-installer]` marker; add it only to the final
commit of an installer delivery or dispatch the workflow manually.

## License

[MPL-2.0](../../LICENSE). See [`TRADEMARKS.md`](../../TRADEMARKS.md) for brand usage.
