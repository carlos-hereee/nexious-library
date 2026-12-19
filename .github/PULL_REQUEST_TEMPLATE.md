## What this changes
<!-- One or two sentences on what a consumer can now do or see. -->

## Why
<!-- The problem or ledger item. Cite a ledger item with its month, for example 2026-12 item 12. -->
Ledger item:
Plan:

## Kind of PR
- [ ] Work into `staging`
- [ ] Dependabot (the whole gate below passed on this branch)
- [ ] Other (explain):

## Local gate (this PC is the gate, CI is a second opinion)
- [ ] `npm run lint` and `npm run lint:css`: 0 errors
- [ ] `npx tsc --noEmit` passes
- [ ] `npx jest --findRelatedTests $FILES` passes (the diff against `origin/staging` plus the disk reading tests)
- [ ] `npm run test` passes (required for a completed plan, or a change to config, setup files, shared test helpers, `package.json`, the lockfile or `tsconfig`)
- Checks not run, and why:

## Changelog and publishing
- [ ] Entries added under `## [Unreleased]` in `CHANGELOG.md`
- [ ] Level this needs at publish: patch / minor / major
- [ ] Safe in production as it stands: a `latest` publish reaches the next client build at once
- [ ] Not safe for `latest` yet: publish under the `next` tag instead

## Tokens and components
- [ ] No token changed
- [ ] Token changed in `_tokens.scss`: the native `tokens` export and the parity tests match
- [ ] Every new or changed export has a doc comment (consumers read the tooltip, not the source)
- [ ] No gradients, no horizontal scroll, no nested ternaries
- [ ] Component register record updated when a registered component moved or changed
- [ ] `grep -rnP '\x{2014}|\x{2013}'` over the touched files returns nothing

## Consumers
- [ ] The client needs a follow up change after the publish (name it):
- [ ] No consumer change needed

## Screenshots
<!-- Before and after for any visual change. -->

## Ledgers (same session as the change)
- [ ] `WIP.md` row added
- [ ] `FUTURE_PLANS.md` item status names the gate it is at
- [ ] `TECH_DEBT.md` entry removed (only when the fix landed)
