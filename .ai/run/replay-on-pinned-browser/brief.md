# Five recorded findings ran on two browsers and two Playwright versions, and their replays no longer run
run: replay-on-pinned-browser · 2026-12-11

## Intent
Re-run the five Klaxon findings' replays on the e2e package's Playwright 1.64 and Chromium 1248, and report every cell that moved.
> "re-run the recorded Klaxon findings' replay.sh scripts on the e2e package's pinned Chromium 1248 … Report every cell that moved."

## Done when
- [ ] A copy of each replay (heading demotion, harmless refactors, colour-only, aria-label, no-rollback) lives in this run's
      directory, differing from the original only in how it reaches Playwright. That diff is saved; the originals stay unedited.
- [ ] Each copy runs end to end, baseline and mutation, with `PW_CHROMIUM` unset, and leaves `src/` and `e2e/` clean afterwards.
- [ ] Per finding, a table of shared cells that moved, cells only in the record, and cells only now; only the first count as moved.
- [ ] Every moved cell is re-run 3 more times, and is reported as reproducible or flaky.
- [ ] Each finding's Markdown record gets one dated Caveats line linking this run's result. No `.json` record is edited.

## Out of scope
Changes under `src/`, `e2e/`, `.ai/harness/`; re-recording a finding; the pre-Klaxon replays (claims-correction, old-baseline).

## Understand
- **Every replay calls Playwright from the root** (`.ai/run/no-rollback-ack-finding/mutations/replay.sh:55`), gone since #46.
  Seven helpers import `@playwright/test` (`.ai/run/no-rollback-ack-finding/mutations/layout-snapshot.mjs:6`), resolved from
  their own folder, so running them from `e2e/` doesn't help.
- **All seven mutation patches still apply to HEAD** (`git apply --check`, 2026-12-11).
- **The recorded environments differ**: the no-rollback record says Playwright 1.30.0 driving Chrome for Testing 156
  (`docs/design/klaxon/findings/no-rollback-ack.md:22`); the first three ran Chromium 110.
- **The suite has grown**: the heading record has 16 e2e and 48 Jest rows (`.ai/run/klaxon-heading-finding/mutations/results.tsv`);
  the acknowledge specs and #47's wait came later. A plain `compare` exit 1 means "something differs", not "something moved".

## Hypothesis
Serves box 4. The browser and Playwright versions change no shared cell. **Falsified if:** a shared cell moves in all four runs.

## Blast radius
`docs/design/klaxon/findings/*.md`

## Doors
None. Every copy and output stays in this run's directory, and nothing outside the repo is written.

## Open decisions
How the copies reach `@playwright/test`. Default: import it by absolute path from `e2e/node_modules`, set
`PLAYWRIGHT_BROWSERS_PATH=0`, and call `npx playwright` from `e2e/`. Cost if wrong: one line per copy.
