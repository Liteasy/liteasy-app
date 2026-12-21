# Architecture

Liteasy is a local-first research workspace. Users install a native client, keep their
library on their own device, and optionally sign in to Liteasy Cloud for model access,
sync, organizations and the community forum.

This repository contains the client side of that system. The cloud services (business
API, identity, forum backend, administration and deployment) are closed source and live in
a separate private repository.

## System context

```text
┌──────────────────────────── Liteasy client (this repository) ───────────────────────────┐
│                                                                                          │
│  Desktop (Tauri: Rust host + React/TS webview)                                          │
│    ├─ local library, PDF/non-PDF reading, annotations, notes, artifacts                 │
│    ├─ built-in AI assistant and research skills (local or user-configured models)       │
│    ├─ local-only profile (no account required)                                           │
│    └─ optional HTTPS calls to Liteasy Cloud with the user's own session                 │
│                                                                                          │
│  Mobile (Tauri: Rust + TS)        Connector (browser extension)     Review MCP (Node)    │
│    local reading, capture,          collect papers while browsing    read-only snapshots │
│    WebDAV, account outbox           export files explicitly          shared by the user  │
│                                                                                          │
│  packages/*  shared domain logic and contracts consumed by the apps                      │
└──────────────────────────────────────────────────────────────────────────────────────────┘
                │ HTTPS (public endpoints, user sessions)          │ MCP (stdio)
                ▼                                                  ▼
     Liteasy Cloud (closed source, separate repo)          external research agents
     API · identity · forum · admin · object storage
```

## Repository structure

```text
apps/
  desktop/              Tauri 2 + React + TypeScript + Fluent UI
    src/app/layout/       application shell and layout primitives
    src/app/controllers/  cross-feature orchestration and state
    src/app/features/     domain features (reader, notes, library, assistant, …)
    src/app/shared/       shared app types, i18n, platform clients
    src-tauri/            Rust host: filesystem, PDF, local index, credentials, windowing
  mobile/               Android client built with Tauri 2 + TypeScript
extensions/
  browser/              Manifest V3 extension for Chrome and Edge
packages/
  annotation-sync/      annotation contracts and merge helpers
  device-control/       desktop ↔ mobile task protocols
  extension-sdk/        connector ↔ desktop exchange formats
  reading-core/         reading progress, outlines and document primitives
  recommendation-core/  recommendation ranking and explanation helpers
  research-skills/      declarative research skills and runtime contracts
  shared/               generated schemas and cross-cutting shared contracts
  ui-kit/               shared visual primitives
services/
  review-mcp/           read-only MCP server for shared review snapshots
fixtures/               stable test fixtures (PDFs, Markdown, JSON)
assets/brand/           icons and brand artwork used in packaging
```

### Why this layout

- **Apps are deployable units.** Each directory under `apps/` and `extensions/` has its
  own `package.json`, lockfile and build output.
- **Packages are libraries.** `packages/*` never import from `apps/*`; they hold protocol
  definitions and pure domain logic that more than one client needs.
- **Services are opt-in helpers.** `services/review-mcp` runs locally only when a user
  starts it; it reads snapshots the user explicitly shares and cannot mutate the app.
- **Fixtures are data, not code.** Tests reference `fixtures/` by relative path; nothing
  in production code imports from it.

## Desktop architecture

The desktop renderer follows a strict one-way dependency chain:

```text
layout ──▶ controllers ──▶ features ──▶ shared types / clients
   ▲                                          │
   └──────────── AppShell composes ───────────┘
```

- `src/app/layout/` owns window chrome, activity bar, panel containers and layout tokens.
- `src/app/controllers/` owns cross-feature behaviour: routing, command dispatch,
  workspace persistence and coordination between features.
- `src/app/features/` contains vertical feature slices. A feature may use shared types,
  clients and packages, but never imports another feature's internal files or the layout.
- `src/app/shared/` holds platform clients (cloud API, identity, model providers),
  i18n catalogs and common types.

The Rust host in `src-tauri/` provides capabilities the webview cannot: local file and
library access, PDF text and rendering helpers, local search indexes, secure credential
storage (Windows Credential Manager, macOS Keychain, Android keystore via JNI on mobile),
WebDAV, deep links and process lifecycle. Commands are explicitly registered in the Tauri
builder; secrets never cross into renderer logs.

Generated contracts (`packages/shared/*.schema.json`) are produced during
`npm run build` by scripts in `apps/desktop/scripts/` and checked in CI by
`npm run ci:contracts`.

## Data and trust boundaries

- **User library data** stays in the app's data directory unless the user signs in and
  chooses to use cloud features. Local-only profiles use an isolated temporary directory.
- **Cloud access** uses HTTPS endpoints supplied at build time (`VITE_*` variables are
  public configuration only — never secrets). Sessions are audience-specific: desktop and
  forum tokens cannot be exchanged.
- **Model providers** are configured by the user. Keys are stored through the OS
  credential store or a local environment file, never in the repository.
- **Connector** data lives in browser-local storage until the user exports it.
- **Review MCP** only sees snapshots the user explicitly shares from the desktop app.

## CI and release flow

```text
push / PR ──▶ desktop-ci.yml
                ├─ policy: decide whether an installer was requested
                ├─ desktop-frontend.yml: lint, smoke, unit tests, UI/browser tests, build
                └─ desktop-windows.yml: Rust check/tests, Release build, NSIS installer
mobile changes ──▶ mobile-android.yml (Rust + JVM + APK debug build)
manual ──▶ windows-installer.yml (full installer from any branch)
```

See [`RELEASE.md`](RELEASE.md) for versioning and release steps.
