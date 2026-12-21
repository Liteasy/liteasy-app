## Summary

<!-- What user-visible problem does this PR solve, and how? Link the issue or discussion: Fixes #... -->

## Changes

- 

## How was this verified?

<!-- Exact commands you ran and their results. Mention anything you could not run and why. -->

- [ ] `npm test` (affected module)
- [ ] `npm run ci:smoke` (desktop)
- [ ] `npm run build` (affected module)
- [ ] `npm run ci:contracts` on a clean commit (desktop schema/lock changes)
- [ ] Rust checks (`cargo check` / `cargo test --locked`)
- [ ] Workflow lint + script tests (`.github/` changes)
- [ ] Manual check: 

## Compatibility and risks

<!-- Breaking changes, schema or storage migrations, dependency updates, platform coverage, follow-ups. -->

## Checklist

- [ ] One logical change; no unrelated formatting or dependency bumps
- [ ] Tests added or updated for behaviour changes
- [ ] Docs updated where commands, configuration or behaviour changed
- [ ] No secrets, personal data, build output or generated run data included
- [ ] Commits are signed off (`git commit -s`)
