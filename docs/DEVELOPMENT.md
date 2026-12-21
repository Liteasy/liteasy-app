# Development guide

This guide covers local setup for the open-source client workspace. All commands start
from the repository root unless noted otherwise.

## Toolchain

| Tool | Version | Notes |
| --- | --- | --- |
| Node.js | `22.23.2` | Pinned in `.nvmrc` and `apps/desktop/.nvmrc` |
| npm | bundled with Node | Each app/package uses its own lockfile with `npm ci` |
| Rust | `1.98.1` | Used by the Tauri hosts of desktop and mobile |
| Playwright Chromium | latest matching lockfile | Needed for browser tests in desktop/connector/mobile |

Tauri host dependencies (WebView2 on Windows, WebKitGTK on Linux, Xcode command line
tools on macOS) follow the official
[Tauri prerequisites](https://v2.tauri.app/start/prerequisites/). Android builds also
need JDK 17, the Android SDK/NDK and the Rust Android targets.

## Desktop

```bash
cd apps/desktop
npm ci
```

### Local-only profile (recommended)

```bash
npm run dev
```

This runs `scripts/dev-local.mjs`: it creates an isolated profile directory, injects a
local-only Tauri configuration and starts the native shell plus Vite. No cloud account or
backend process is required — data is stored in the profile directory and kept between
runs so you can reproduce bugs with real local state.

Useful variants:

```bash
npm run dev:local -- --profile <directory>   # use a specific empty/marked profile directory
npm run dev:local -- --frontend              # Vite only, in local-only mode
npm run dev:desktop                          # Vite only at http://127.0.0.1:1420
```

### Working against a Liteasy environment

To exercise cloud features, sign in from the app to a Liteasy environment. Public build
variables configure the endpoints:

| Variable | Purpose |
| --- | --- |
| `VITE_LITEASY_CLOUD_URL` | Liteasy business API base URL |
| `VITE_LITEASY_IDENTITY_URL` | OIDC issuer / identity URL |
| `VITE_FORUM_API_URL` | Community forum API base URL |
| `VITE_FORUM_WEB_URL` | Community forum web URL |

Never put secrets in `VITE_*` variables: they are compiled into the client bundle. Model
provider keys are entered by the user in Settings and stored in the operating system
credential store.

The full desktop feature reference (local storage, PDF pipeline, AI assistant, model
providers, Zotero import, export, accessibility) lives in
[`apps/desktop/README.md`](../apps/desktop/README.md).

## Mobile

```bash
cd apps/mobile
npm ci
npm run dev              # browser preview
npm test
npm run build
```

Native Android builds need the Android SDK/NDK and Rust targets:

```bash
npm run android:build    # debug APK (aarch64)
npm run android:dev      # run on a connected device/emulator
```

See [`apps/mobile/README.md`](../apps/mobile/README.md) for device acceptance scenarios.

## Browser connector

```bash
cd extensions/browser
npm ci
npm test
npm run build
npm run package          # zip for Chrome / Edge
```

The connector bundles an upstream Zotero-connector-derived translation layer; its README
explains the optional upstream setup and packaging steps.

## Review MCP server

```bash
cd services/review-mcp
npm ci
npm test
npm start
```

It requires a running Liteasy Desktop with a user-shared review snapshot. See
[`services/review-mcp/README.md`](../services/review-mcp/README.md).

## Shared packages

Packages are consumed by relative imports from the apps (`packages/shared`,
`packages/reading-core`, …) and are tested through the app test suites. Generated
schemas in `packages/shared/*.schema.json` are produced by:

```bash
cd apps/desktop
npm run schema:visualization
npm run schema:objects
npm run schema:resources
```

After changing a schema or generator, commit the regenerated files; `npm run ci:contracts`
verifies that generation is deterministic and lockfiles are clean.

## Environment files and secrets

- Copy `.env.example` to `.env.local` only when a module documents it; both `.env` and
  `.env.*` are git-ignored except examples.
- No server code or shared test credentials live in this repository. Create your own
  local account or use the local-only profile.
- Before opening a PR, check `git status --short --untracked-files=all` and make sure no
  personal data, logs, build output or credentials are staged.

## Troubleshooting

- **`npm ci` fails on Node version** — check `node --version` matches `.nvmrc`.
- **`cargo` cannot find the frontend build** — run `npm run build` in `apps/desktop`
  before default-feature Rust tests.
- **Vite port 1420 is busy** — stop the other dev server or pass `--port` to Vite
  directly; the local-only profile uses a fixed port.
- **Browser tests cannot find Chromium** — run
  `npx playwright install chromium` in the module directory.
