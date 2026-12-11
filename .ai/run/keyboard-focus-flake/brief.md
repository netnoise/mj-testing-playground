# The keyboard-focus e2e test fails about 1 run in 5 on its first focus check, cause unproven
run: keyboard-focus-flake · 2026-12-11

## Intent
Prove why "is operable by keyboard alone" fails intermittently, then make it deterministic without weakening what it asserts.
> "Find and fix the cause of the flaky keyboard-focus e2e test in e2e/board.spec.ts … Cause unknown."

## Done when
- [ ] A throwaway probe, over at least 100 repeats, records whether the `All` filter existed when the first `Tab` was pressed. Every
      failure is a "not rendered yet" repeat; raw output and a counts table are in the run directory; the probe is then removed.
- [ ] The race can be forced on purpose (e.g. CDP CPU throttling), and the unfixed test then fails far more often than 1 in 5.
- [ ] Fixed: 5 batches of 20 (`--repeat-each=20`) plus 3 at `--workers=1` fail 0 of 160 under `HARNESS_DEEP=1`, and also 0 under
      the forced race.
- [ ] The diff to `e2e/board.spec.ts` only adds a wait before the first `Tab`; every assertion in `e2e/board.spec.ts:28` onward stays.
- [ ] `bash .ai/harness/verify.sh deep` is green.

## Out of scope
App code under `src/` (if the probe shows a real app defect, stop: a different job); other specs; Playwright config, retries or
timeouts (a better number by config is door 7's shape); the browser pin.

## Understand
- **Every recorded failure is the first check.** The 2026-09-30 raw output (on branch `claude/harness-browser-pane-note`, PR #45)
  has 57 failures, all at `e2e/board.spec.ts:28`, none at the later check after four more Tabs.
- **The Tab follows navigation directly** (`e2e/board.spec.ts:24`). `goto` waits for `load` only; the board renders after bootstrap
  and the router binding `?scenario=` as an input (`src/app/app.config.ts:9`, `src/app/board/board.ts:23`).
- **The button turns up, focus doesn't.** The recorded call log resolves `All` repeatedly as "not focused" for 5 s: it exists by
  then, but the Tab was already spent. Nothing focusable precedes it (`src/app/app.html:1`, `src/app/board/board.html:21`).
- **Data is synchronous** (`src/app/incidents/incident-source.ts:23`), so only bootstrap and routing take time, which fits failures
  clustering when the machine is busy. The sibling test waits for the `h1` before acting (`e2e/board.spec.ts:11`); this one doesn't.

## Hypothesis
Serves boxes 1–3. The first `Tab` sometimes lands before the board's buttons exist. **Falsified if:** any probe failure had `All`
rendered at the moment of the `Tab`, or the fixed test still fails in the 160 repeats.

## Blast radius
`e2e/board.spec.ts`

## Doors
Door 4 (weakening a test), judged not crossed: assertions are unchanged, and a real user can't Tab into a page that isn't drawn.
Default: add the wait. Cost if wrong: a slow-render regression goes unflagged here, which matters only once rendering is async.

## Open decisions
What to wait for. Default: the `h1`, as `e2e/board.spec.ts:11` does. Cost if wrong: one line.
