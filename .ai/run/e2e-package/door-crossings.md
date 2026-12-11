# Door crossings — e2e-package
Authorized by: the human, who applied and committed the proposal in `door7/` themselves (commit dfdf47b).
Trial before applying: `output/door7-trial.txt` (scratch copy, smoke 2 passed, deep 8 passed, PW_CHROMIUM unset).

## playwright.config.ts → e2e/playwright.config.ts (door 7)
Moved into the e2e package: it imports `@playwright/test`, which the root no longer installs. `testDir` is now `.`,
the `webServer` commands are relative to `e2e/` (`node serve-dist.mjs`, `npm --prefix .. run start`), and a comment
says where the config lives. Projects, retries, workers, timeouts, reuse rules and the `PW_CHROMIUM` override are
unchanged.

## .ai/harness/verify.sh (door 7)
Playwright now runs through the e2e package: `npm --prefix e2e test -- <specs>` instead of `npx playwright test`,
and the deep spec list is taken from inside `e2e/`. New preflight check: fail with "run npm --prefix e2e ci" when
`e2e/node_modules/@playwright/test` is missing. Comments name the moved config. No tier gained or lost a check.

## .claude/hooks/budget.mjs (door 7)
`GATE_SCOPE` names `e2e/playwright.config.ts` instead of `playwright.config.ts`, so the moved config stays protected.
Nothing else changed.

## Gap found while applying
This preflight flagged `verify.sh` and `budget.mjs`, but not the config move. `gateDiff` runs `git diff --name-only`,
which reports a rename under its new path only, and the scope list it read still named the old one. A protected file
renamed out of scope is invisible to the check.
