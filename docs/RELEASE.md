# Release guide

This document describes how client releases are versioned, validated and published. The
website download configuration and the closed-source gateway are operated from the
private platform repository; this repository produces the client artifacts.

## Versioning

The desktop version is stored in five places and must be bumped together in one commit:

1. `apps/desktop/package.json` (`version`)
2. `apps/desktop/package-lock.json` (root `version` and root package entry)
3. `apps/desktop/src-tauri/Cargo.toml`
4. `apps/desktop/src-tauri/Cargo.lock` (application package entry)
5. `apps/desktop/src-tauri/tauri.conf.json`

Use semantic versioning. Pick the next unused version higher than every released tag and
delivered build. Do not downgrade versions through merges or templates, and do not mix
unrelated dependency upgrades into a release bump.

Mobile versions follow the Android project configuration under `apps/mobile/src-tauri`;
the connector has its own manifest version under `extensions/browser`.

## Release checklist

1. **Freeze scope** — merge only reviewed PRs into `main`; confirm `main` is green.
2. **Bump versions** — update the five desktop files (or mobile/connector equivalents).
3. **Verify on the release commit**

   ```bash
   cd apps/desktop
   npm ci
   npm test
   npm run build
   npm run ci:contracts
   ```

   On a Windows machine or through CI, complete the Rust checks from
   [`TESTING.md`](TESTING.md).
4. **Run the installer workflow** — add `[windows-installer]` to the final commit message
   of the release, or start `windows-installer.yml` / `desktop-ci.yml` manually with
   `build-installer=true`. PR titles/labels also trigger the full pipeline, so remove the
   marker or label from ongoing PRs.
5. **Check artifacts** — confirm the workflow produced the NSIS installer
   (`Liteasy-windows-x64-installer`) and that the install-and-launch smoke test passed.
   For the macOS candidate workflow, verify the Apple Silicon DMG, its checksums and the
   verification report; candidate builds use temporary signing and need Developer ID
   signing/notarization plus real-device installation before public distribution.
6. **Publish** — the release manager uploads installers to the download bucket, verifies
   SHA-256 from a public download, updates the download links in the website
   configuration and rebuilds the gateway. Record the PR, commit, workflow run, artifact
   hashes and rollback point.

## Hotfixes

Branch from the release commit when `main` has moved on, apply the minimal fix with a
test, repeat the verification above and publish a patch version. Keep the hotfix commit
merged back into `main`.

## What not to do

- Do not build installers from uncommitted or dirty trees.
- Do not attach `[windows-installer]` to ordinary commits.
- Do not treat a Linux test pass or a development-mode `cargo check` as evidence that the
  Windows installer works.
- Do not commit installers, signing keys, certificates or `target/` directories.
