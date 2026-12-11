# The e2e suite depends on a browser cache outside the repo, and that cache is gone
run: e2e-package · 2026-12-11

## Intent
Make `e2e/` a package of its own whose install brings Playwright and its Chromium, so a clean checkout runs the suite unaided.
> "e2e should be its own package with everything it needs"

## Done when
- [ ] `e2e/package.json` (new) and its lockfile pin `@playwright/test` ~1.64.1; the root `package.json` no longer lists it.
- [ ] From no `e2e/node_modules`, `npm --prefix e2e ci` alone installs Playwright and Chromium under `e2e/`; no user cache appears.
- [ ] `npm run e2e` and `npm run e2e:ui` work from the root; with `PW_CHROMIUM` unset, `verify.sh deep` is green on the
      package's own Chromium (version in the digest).
- [ ] `.ai/harness/shots.sh` still writes a screenshot; `src/app/smoke-routes.spec.ts` passes unchanged; `CLAUDE.md` matches.

## Out of scope
Any spec's content; the keyboard-focus flake (its own run, stacked on this one); bumping Playwright.

## Understand
- **Playwright is a root devDependency** (`package.json:38`); its per-user browser cache is empty, hence `playwright.config.ts:23`.
- **The config must move into `e2e/`**: it imports `@playwright/test` (`playwright.config.ts:1`), which won't resolve from the root.
  Its `testDir` and `webServer` command are relative (`playwright.config.ts:6`, `playwright.config.ts:43`).
- **The gate calls Playwright from the root** (`.ai/harness/verify.sh:109`, `.ai/harness/verify.sh:120`), and so does
  `.ai/harness/shots.sh:97`. Jest reads `e2e/smoke-routes.ts` (`src/app/smoke-routes.spec.ts:3`), which imports nothing.
- **Door 7 matches exact paths** (`.ai/harness/lib.mjs:38`) and names `playwright.config.ts` (`.claude/hooks/budget.mjs:58`): a
  moved config silently leaves door 7 unless `e2e/playwright.config.ts` (new) joins the list.

## Hypothesis
Serves all boxes. `PLAYWRIGHT_BROWSERS_PATH=0` in the e2e package's scripts keeps the browser inside `e2e/node_modules`.
**Falsified if:** any root tool (the gate, `shots.sh`, Jest) still needs `@playwright/test` at the root.

## Blast radius
`e2e/package.json` (new), `e2e/package-lock.json` (new), `package.json`, `package-lock.json`, `.ai/harness/shots.sh`,
`CLAUDE.md`, `.gitignore`

## Doors
Door 1 (moving a dependency): decided by your request; same version, moved. Door 7: the config move, `verify.sh`'s calls and
`GATE_SCOPE` gaining the new path, as one patch for you to apply. Cost if the scope line is skipped: agents can edit the config.

## Open decisions
Browser location. Default: `e2e/node_modules` via `PLAYWRIGHT_BROWSERS_PATH=0`. Cost if wrong: one env var.
