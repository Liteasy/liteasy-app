# Security policy

## Supported versions

Security fixes are prepared for the latest released version of Liteasy Desktop, Mobile
and the Connector extension. Older releases receive fixes only when the risk affects them
directly.

## Reporting a vulnerability

Please report vulnerabilities **privately**. Do not open a public GitHub issue, discussion
or pull request that contains exploit details.

Use GitHub's private vulnerability reporting on this repository:
**Security → Report a vulnerability** (Repository security advisories).

Include, where possible:

- affected product, version and operating system;
- a description of the issue and its impact;
- reproduction steps or a proof of concept;
- any suggested mitigation;
- whether you would like to be credited in the advisory.

We aim to acknowledge reports within **3 working days** and to agree on a disclosure
timeline with you. Please give us a reasonable opportunity to release a fix before
publishing details.

## Scope

In scope:

- code in this repository (`apps/desktop`, `apps/mobile`, `extensions/browser`,
  `packages/*`, `services/review-mcp` and CI workflows);
- leaks of tokens, credentials or user data through this repository or its build
  artifacts;
- vulnerabilities in the desktop local host, the Android shell, the Connector extension or
  the Review MCP server that can be triggered by untrusted content (for example a
  malicious paper, web page or shared snapshot).

Out of scope:

- vulnerabilities in the closed-source Liteasy Cloud services — report them through the
  same private channel and we will route them internally;
- findings that require physical access to an unlocked device;
- issues only reproducible with a compromised browser or operating system;
- automated scanner reports with no demonstrated impact.

## Handling secrets

Never commit API keys, tokens, cookies, signing certificates or personal library data.
Local-only development does not require any server secret. If you accidentally commit a
credential, rotate it immediately and contact the maintainers so the history can be
cleaned up.
