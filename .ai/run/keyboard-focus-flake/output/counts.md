# Probe: was the `All` filter rendered when the first Tab arrived?

`e2e/focus-probe.spec.ts` (throwaway): the keyboard test up to its first focus check, unchanged, plus an init script that
records inside the page, on the first Tab keydown, whether `app-board .filters button` existed. Production build
(`HARNESS_DEEP=1`), the e2e package's Chromium 1248, `--repeat-each=20`.

| Batch | Mode | Failed | Passed |
|---|---|---|---|
| probe-1 | parallel | 4 | 16 |
| probe-2 | parallel | 0 | 20 |
| probe-3 | parallel | 2 | 18 |
| probe-4 | parallel | 2 | 18 |
| probe-5 | parallel | 0 | 20 |
| probe-w1-1 | `--workers=1` | 17 | 3 |
| probe-w1-2 | `--workers=1` | 8 | 12 |

Cross-tab over all 140: **33 failed, every one with `All` not rendered at the Tab and focus left on `BODY`; 107 passed,
every one with `All` rendered and focus on a `BUTTON`.** In every repeat `<app-board>` itself already existed: the router had
created the host element, but the board's template hadn't been drawn yet. Failing Tabs landed 21–44 ms after navigation start.
Passing Tabs landed between 24 and 106 ms, so timing alone doesn't separate the two; only whether the template was drawn does.

## Forcing the race

| Lever | Test | Failed | Passed |
|---|---|---|---|
| `PROBE_CPU_THROTTLE=6` (CDP `Emulation.setCPUThrottlingRate`) | unfixed | 0 | 40 |
| `PROBE_DELAY_RENDER_MS=300` (first second's `setTimeout`/`requestAnimationFrame` +300 ms) | unfixed | 40 | 0 |

CPU throttling slows the Tab's handling as much as the render, so it doesn't open the gap. Delaying only the timers that
zoneless Angular's first change detection waits on does: 40 of 40 fail, all with `All` unrendered at the Tab.
