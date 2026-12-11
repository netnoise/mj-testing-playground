# Input (verbatim, 2026-12-11)

> also write a brief for the keyboard-focus flake

Passed to /brief as:

> Find and fix the cause of the flaky keyboard-focus e2e test in e2e/board.spec.ts ("is operable by keyboard alone…": one Tab then toBeFocused). Measured on 2026-09-30 in .ai/run/harness-note-browser-pane/output/counts.md (on branch claude/harness-browser-pane-note, PR #45): fails 16–25% of 20-repeat batches against the production build, regardless of the browser pane, failures cluster in time. Cause unknown.

## Before opening the run (2026-12-11)

No Playwright browser is installed (`~/Library/Caches/ms-playwright` is gone). Asked which browser to use; the answer, verbatim:

> e2e should be its own package with everything it needs

Run not opened. That is a separate job (own `package.json` for `e2e/`, its browser installed inside it), and this run waits on it.
