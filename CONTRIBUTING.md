# Contributing to Liteasy

Thanks for taking the time to improve Liteasy. This guide explains how we work and what
we expect from a contribution so that reviews stay fast and friendly.

> **New to the project?** Start with [`docs/HANDOFF.md`](docs/HANDOFF.md) for the
> task-oriented onboarding path (repo map, local setup, staging endpoints, release and
> who to ask), then come back here for contribution rules.

## Code of conduct

Everyone participating in this repository is expected to follow our
[Code of Conduct](CODE_OF_CONDUCT.md). Report unacceptable behaviour to the maintainers
listed in that document.

## Ways to contribute

- **Report a bug** — use the bug report issue form. Include your OS, Liteasy version,
  exact reproduction steps, expected and actual behaviour, and logs or screenshots where
  possible. Remove personal library content and API keys before posting.
- **Propose a feature** — open a feature request or a discussion first. Tell us who the
  user is, what they are trying to finish, and how they currently work around it.
- **Improve documentation or translations** — small, focused PRs are welcome. Keep
  Chinese and English docs in sync when both exist.
- **Send code** — bug fixes, tests, accessibility improvements, performance work and new
  capabilities that fit the product direction.

## Before you start large work

Open an issue to agree on scope before spending time on a large PR, a new dependency, a
cross-package refactor or a change to shared contracts. Look for issues labelled
[`help wanted`](https://github.com/Liteasy/liteasy-app/labels/help%20wanted) or
[`good first issue`](https://github.com/Liteasy/liteasy-app/labels/good%20first%20issue).

Security vulnerabilities must be reported privately — see [SECURITY.md](SECURITY.md).

## Development workflow

1. Fork the repository (or, if you have write access, create a branch from the latest
   `origin/main`).
2. Use a descriptive branch name: `feat/quick-ask-highlight`, `fix/pdf-crash-on-empty-page`,
   `docs/dev-setup`.
3. Make one logical change per pull request. Avoid drive-by formatting or unrelated
   dependency upgrades.
4. Follow the architecture and coding rules in [AGENTS.md](AGENTS.md) and
   [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
5. Run the checks that match your change — see [docs/TESTING.md](docs/TESTING.md).
6. Open a pull request using the template. Describe the user-visible change, how you
   verified it, and any known limitations.

## Commit messages

Use short imperative subjects, optionally with a conventional prefix:

```text
feat(desktop): add selection lookup presets
fix(mobile): keep outbox entries after account switch
docs: explain local-only development profile
test(reading-core): cover pdf annotation anchors
```

Keep commits buildable and focused. If a reviewer asks for a change, add a new commit or
force-push only your own feature branch, never a shared branch.

## Pull request expectations

- Link the issue or discussion that motivated the change.
- Include tests for behaviour changes, or explain why a test is not practical.
- Update documentation when you change commands, configuration, architecture or user
  behaviour.
- Keep changes inside this repository self-contained. The cloud backend is closed source;
  PRs that depend on unreleased server changes should say so explicitly.
- Be responsive to review comments. Unreviewable or stale PRs may be closed after a
  friendly reminder, and can always be reopened.

## Licensing and sign-off

By contributing you agree that your contribution is licensed under the repository's
[Mozilla Public License 2.0](LICENSE) and that you have the right to submit it. Add a
`Signed-off-by: Your Name <you@example.com>` line to your commits (`git commit -s`) to
certify the Developer Certificate of Origin.

Do not include personal data, private papers, API keys, tokens or customer content in
issues, fixtures, screenshots or commit history.
