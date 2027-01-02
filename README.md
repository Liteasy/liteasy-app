<div align="center">

<img src="https://raw.githubusercontent.com/Liteasy/.github/main/profile/assets/banner.svg" alt="Liteasy — Read what you came for. Then go deeper like a researcher." width="100%" />

[![Desktop CI](https://github.com/Liteasy/liteasy-app/actions/workflows/desktop-ci.yml/badge.svg?branch=main)](https://github.com/Liteasy/liteasy-app/actions/workflows/desktop-ci.yml)
[![Mobile Android](https://github.com/Liteasy/liteasy-app/actions/workflows/mobile-android.yml/badge.svg?branch=main)](https://github.com/Liteasy/liteasy-app/actions/workflows/mobile-android.yml)
[![License: MPL 2.0](https://img.shields.io/badge/License-MPL_2.0-brightgreen.svg)](LICENSE)
[![Community](https://img.shields.io/badge/Community-Forum-1E5B8F?logo=discourse&logoColor=white)](https://community.staging.liteasyclaw.com/)
[![Good first issues](https://img.shields.io/badge/Good%20first%20issues-welcome-2E8B57)](https://github.com/Liteasy/liteasy-app/labels/good%20first%20issue)

# Liteasy

**Read what you came for. Then go deeper like a researcher.**

Liteasy is an AI-native literature workspace that brings paper discovery, close reading,
annotations, notes and research outputs into one place — so every step of understanding
stays traceable to its source.

[Website](https://staging.liteasyclaw.com/) · [Community](https://community.staging.liteasyclaw.com/) · [Issues](https://github.com/Liteasy/liteasy-app/issues) · [Discussions](https://github.com/Liteasy/liteasy-app/discussions)

[English](README.md) · [简体中文](docs/README.zh-CN.md) · [**New contributor? Start here →**](docs/HANDOFF.md)

</div>

---

> **New here?** Read [`docs/HANDOFF.md`](docs/HANDOFF.md) first — it covers what this repo is, how to run it, how to connect to staging, how releases work and who to ask. Then pick a [`good first issue`](https://github.com/Liteasy/liteasy-app/labels/good%20first%20issue) or read [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md).

## About this repository

This is the **open-source client workspace** of Liteasy. It contains everything that runs
on a user's own device:

| Path | What it is | Stack |
| --- | --- | --- |
| [`apps/desktop`](apps/desktop) | Liteasy Desktop — the main reading and research workbench | Tauri 2 · Rust · React · TypeScript · Fluent UI |
| [`apps/mobile`](apps/mobile) | Liteasy Mobile — reading, capture, WebDAV and account sync on Android | Tauri 2 · Rust · TypeScript |
| [`extensions/browser`](extensions/browser) | Liteasy Connector — a Chrome / Edge extension for collecting papers while browsing | TypeScript · WebExtensions |
| [`packages`](packages) | Shared domain packages: reading core, annotation sync, recommendation core, research skills, shared contracts and UI kit | TypeScript |
| [`services/review-mcp`](services/review-mcp) | A read-only MCP server that exposes review snapshots a user explicitly shares from the desktop app | Node.js · MCP |
| [`fixtures`](fixtures) | Stable, non-personal test fixtures used by the client test suites | JSON · PDF · images |
| [`assets`](assets) | Brand assets used by client packaging | SVG · PNG |

The Liteasy Cloud services — business API, identity, forum backend, administration and
deployment — are **closed source** and live in a separate private repository. The open
client reaches them only through public HTTPS endpoints and user-held sessions; no server
secrets or service implementations are part of this repository.

## Highlights

- **Reading that fits the way you think** — PDF and non-PDF reading, full-text translation
  that preserves layout, selection-level "quick ask", and *thin reading* that guides you
  from the question a paper asks down to its evidence.
- **Research skills** — composable, inspectable skills that help you survey a paper first
  and then follow your own curiosity, with sources, coverage and verification status kept
  for every output.
- **One workspace for everything** — papers, annotations, notes, questions and artifacts
  live together and can be composed on boards, mind maps, graphs and exportable documents.
- **Built for real research workflows** — organizations with shared libraries, literature
  assignment and shared annotations; Zotero library import; Markdown and document export;
  MCP interoperability with external research agents.
- **Local-first** — the desktop app is usable without an account in a local-only profile,
  and your library stays on your machine unless you choose to sign in and sync.

## Quick start

### Prerequisites

- Node.js `22.23.2` (see [`.nvmrc`](.nvmrc); the desktop app pins the same version in
  `apps/desktop/.nvmrc`)
- Rust toolchain `1.98.1` with Cargo (only needed for the native Tauri shell)
- Tauri system dependencies for your OS — see the
  [Tauri prerequisites guide](https://v2.tauri.app/start/prerequisites/)

### Run the desktop app

```bash
git clone https://github.com/Liteasy/liteasy-app.git
cd liteasy-app/apps/desktop
npm ci
npm run dev          # starts Liteasy Desktop in an isolated local-only profile
```

Prefer the browser while working on UI? Run the frontend alone:

```bash
npm run dev:desktop  # Vite dev server at http://127.0.0.1:1420
```

To work against a hosted Liteasy environment instead of a local-only profile, point the
desktop app at that environment with the `VITE_LITEASY_CLOUD_URL`,
`VITE_FORUM_API_URL`, `VITE_FORUM_WEB_URL` and `VITE_LITEASY_IDENTITY_URL` variables (see
[`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md)).

### Verify your change

```bash
cd apps/desktop
npm test                              # Vitest unit and component tests
npm run ci:smoke                      # module naming, Tauri resources, i18n
npm run build                         # type-check, schema generation and production bundle
npm run ci:contracts                  # generated schemas and lockfiles stay clean
```

Rust host checks and release validation are described in
[`docs/TESTING.md`](docs/TESTING.md) and [`docs/RELEASE.md`](docs/RELEASE.md).

## Repository layout

```text
liteasy-app/
├── apps/
│   ├── desktop/            # Tauri + React + TypeScript workbench
│   └── mobile/             # Android client (Tauri + TypeScript)
├── extensions/
│   └── browser/            # Liteasy Connector browser extension
├── packages/               # Shared client domain packages
│   ├── annotation-sync/
│   ├── device-control/
│   ├── extension-sdk/
│   ├── reading-core/
│   ├── recommendation-core/
│   ├── research-skills/
│   ├── shared/
│   └── ui-kit/
├── services/
│   └── review-mcp/         # Read-only review snapshot MCP server
├── fixtures/               # Stable test fixtures
├── assets/brand/           # Brand assets
├── docs/                   # Architecture, development, testing and release docs
└── .github/                # CI workflows, composite actions and repo automation
```

Dependency rules that keep the workspace healthy:

```text
apps/* ──▶ packages/* ──▶ (public types and contracts only)
apps/desktop: layout → controllers → features → shared types / clients
Review MCP: reads local snapshots only; never writes back to the desktop app
```

The desktop app does **not** import from `services/` or `extensions/`, features never
import the app shell, and production code never depends on test fixtures. Full rules live
in [`AGENTS.md`](AGENTS.md) and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Contributing

We welcome bug reports, documentation fixes, translations and focused pull requests.
Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) first. In short:

1. Open an issue or start a discussion before large changes.
2. Branch from `main` and keep one pull request to one reviewable change.
3. Run the checks in [`docs/TESTING.md`](docs/TESTING.md) that match your change.
4. Sign off that your contribution complies with the
   [code of conduct](CODE_OF_CONDUCT.md).

Good first contributions are labelled
[`good first issue`](https://github.com/Liteasy/liteasy-app/labels/good%20first%20issue).

## Security

Please report vulnerabilities privately — do **not** open a public issue. See
[`SECURITY.md`](SECURITY.md) for the disclosure process and scope.

## License

Liteasy client code is licensed under the [Mozilla Public License 2.0](LICENSE).
The Liteasy name and logo are trademarks of the Liteasy team; see
[`TRADEMARKS.md`](TRADEMARKS.md) before reusing them in forks or derivative products.
