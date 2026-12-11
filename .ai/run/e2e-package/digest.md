## e2e is its own package, browser included   claude/e2e-package · verify deep ✓ · ~13m by the run clock · 12 files

### One decision for you
Master's root `package-lock.json` already failed `npm ci` on npm 11.20 ("Missing: @emnapi/core@1.11.3", "@emnapi/runtime@1.11.3"),
before this run touched it. I regenerated it with `npm install`, so besides dropping Playwright the lockfile diff adds those two
optional peers and drops some `"peer": true` flags. **Default: keep it**, since a lockfile that `npm ci` refuses is worse.
**Cost if wrong:** about 80 lines of lockfile noise in this PR, unrelated to the move. **Reversible:** yes, it's one file.

### What surprised me
- The run's file budget counts untracked files, so installing the package before `.gitignore` covered `e2e/node_modules` put 565
  files on the ruler and blocked every edit, `.gitignore` included.
- The protected-path preflight never saw the config move. It flagged `verify.sh` and `budget.mjs`, but not `playwright.config.ts`
  → `e2e/playwright.config.ts`: `gateDiff` (`.ai/harness/lib.mjs:116`) uses `git diff --name-only`, which reports a rename under
  its new path only, and the scope list it read still named the old path.

### What I did — and what is NOT verified
- `e2e/package.json` pins `@playwright/test` ~1.64.1; its `postinstall` and scripts set `PLAYWRIGHT_BROWSERS_PATH=0`. After
  `rm -rf e2e/node_modules`, `npm --prefix e2e ci` installed Chromium 1248 (Chrome 156) under `e2e/node_modules`, and
  `~/Library/Caches/ms-playwright` still doesn't exist (`.ai/run/e2e-package/output/clean-ci.txt`).
- The root drops Playwright (`npm ls @playwright/test` is empty) and `npm run e2e` delegates (`--list` finds 10 tests in 3 files).
  `shots.sh` runs from `e2e/` and wrote 3 shots of `/board`. `smoke-routes.spec.ts` passes unchanged; no spec or `src/` file
  changed.
- `verify.sh deep` is green on the applied patch with `PW_CHROMIUM` unset: smoke 2 passed, the rest 8 passed (`.ai/run/e2e-package/output/deep.txt`).
- **Not verified:** `npm run e2e:ui` (it's interactive); a CI or other-OS install; the non-deep `npm run e2e` path that starts
  `ng serve` through `npm --prefix ..`.

### What I widened or crossed
- **Door 7**, all three files applied and committed by you in `dfdf47b`, disclosed in `door-crossings.md`. The config moved into
  `e2e/`, `verify.sh` runs Playwright through the package with a new "package not installed" preflight check, and `budget.mjs`'s
  `GATE_SCOPE` names `e2e/playwright.config.ts`.
- **Door 1:** `@playwright/test` moved from the root to the e2e package at the same version, as you asked.
- **The budget block:** no revision. I deleted the regenerable `e2e/node_modules`, made the `.gitignore` edit through Edit, and
  reinstalled.

### What I got wrong
- I first trimmed the root lockfile with a Bash script. `npm ci` then failed on the pre-existing drift, so I reverted the trim
  and used `npm install`.
- My first commit command for you named the old config path, which `git mv` had already staged, so `git add` failed. It cost you
  one retry.

### Next step
Push `claude/e2e-package`, and you open the PR. Then I'll rebase `claude/keyboard-focus-flake` (local only) onto it. Restart the
session: `budget.mjs` changed. The `gateDiff` rename gap is worth an `OWED.md` line.
