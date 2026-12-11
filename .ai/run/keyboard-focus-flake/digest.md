## Keyboard-focus flake: the Tab beat the board's render; fixed by waiting for the target   claude/keyboard-focus-flake · verify deep ✓ · ~10m by the run clock · 1 file

### What surprised me
- **The obvious fix was wrong, and only the forced race showed it.** Waiting for the `<h1>` (the brief's default) passed 160 of
  160 natural runs and failed 40 of 40 forced ones. The board draws its `<header>` one render before the body of its
  `@switch (status())`. The heading wait only worked naturally because its own round trip gave the second render time to happen.
- **CPU throttling doesn't force the race** (0 of 40 failed at 6×), because it slows the Tab's handling as much as the render.
  Delaying the first second's `setTimeout`/`requestAnimationFrame` by 300 ms does (40 of 40).
- **`--workers=1` failed far more often than parallel runs**: 25 of 40 against 8 of 100. This run didn't explain it.

### What I learned about your system
- **Every failure was the Tab arriving before the filters existed.** Over 140 repeats, all 33 failures had `All` unrendered at the
  Tab and focus left on `<body>`, and all 107 passes had it rendered (`.ai/run/keyboard-focus-flake/output/counts.md`).
  `<app-board>` itself always existed. Only its template body was late.
- **This explains the 2026-09-30 numbers without the browser pane**: a race between `load` and the board's second render,
  whose odds depend on machine load.

### What I did — and what is NOT verified
- `e2e/board.spec.ts`: one wait added before the first `Tab`, for the `All` filter to be visible. The locator moved up two lines
  to be shared; every assertion is unchanged. A comment gives the reason and points to this run.
- Results: natural 0 of 160 (5×20 parallel, 3×20 `--workers=1`); forced 0 of 40; `verify.sh deep` green
  (`.ai/run/keyboard-focus-flake/output/deep.txt`), on the e2e package's Chromium 1248.
- **Not verified:** the forced rows ran the probe's copy of the test with the same wait (`PROBE_WITH_FIX`), not `board.spec.ts`
  itself. Why the `@switch` body renders a pass after the header (app behaviour, out of scope). Other specs that act right after
  `goto` use locator actions, which wait on their own, so I didn't check them.

### What I widened or crossed
- **Revision:** `--add-path e2e/focus-probe.spec.ts`, for the throwaway probe the brief's first box names. It was deleted before
  the deep gate; a copy is in `.ai/run/keyboard-focus-flake/probe/focus-probe.spec.ts.txt`.

### What I got wrong
- I wrote "the heading is drawn in the same pass as the filters" into the spec comment from reading the template, before
  measuring it. The forced race disproved it, and the comment now says the opposite, with the evidence.
- I first saved the probe copy as `.spec.ts` inside the run directory. Jest picked it up and failed one deep run; it's now `.txt`.

### Next step
Push `claude/keyboard-focus-flake` (based on master, nothing stacked), and you open the PR.
