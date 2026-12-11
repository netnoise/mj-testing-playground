# 0009 — The fake backend is a small Node server, not MSW

## Problem
Decision 0006 (item 4) makes the backend a control variable: "One real Node BFF plus MSW fakes behind
the same contract. If the frontend test suite can tell which one is serving, that's implementation
coupling worth finding." Decision 0007 repeats MSW as the fake path. Nothing has been built on it: the
board still reads a synchronous in-app fixture (`src/app/incidents/incident-source.ts:23`), the app
makes no HTTP calls (`src/app/app.config.ts:6-11` provides no HTTP client), and failures are driven by
the `?scenario=` query parameter, which the app itself reads (`src/app/board/board.ts:23`).

Before the next step on the roadmap, "a fake that can fail" behind a real network boundary, the owner
asked whether MSW was the right tool. Their experience with it elsewhere was poor, probably because of
setup complexity, and they asked what the alternatives were.

## Root cause
0006 named a tool where it only needed to state a requirement. The requirement is: **the app's code
path is identical whichever backend answers, and the same browser specs run against either one without
knowing which.** MSW can meet it, but MSW was never compared against other ways of meeting it.

## Decision
1. **Browser layers (Playwright and manual runs) use a fake BFF: a small, zero-dependency Node HTTP
   server** that implements the BFF's contract, in the same style as `e2e/serve-dist.mjs`. The app
   calls `/api` on its own origin. `ng serve` and the production-build server proxy `/api` to whichever
   backend is running: the fake or the real BFF. Which one runs is the whole switch, and no spec or app
   code changes with it.
2. **Scenarios are chosen by a cookie the fake reads and the real BFF ignores.** A spec sets it for its
   own browser context, so parallel tests can run different scenarios. Once the board talks HTTP, the
   app's own `?scenario=` seam is retired: the app should no more know about scenarios than it knows
   which backend is serving.
3. **Jest uses Angular's built-in HTTP test double** (`provideHttpClientTesting` and
   `HttpTestingController`), with no new dependency. It reads the same JSON scenario fixtures as the
   fake server, so the two fakes share data, not code.
4. **When the real BFF exists, one contract suite runs against both servers.** That suite is the
   control-variable experiment from 0006, run against the backends directly.
5. **MSW is not adopted now.** The revisit trigger is below, under Trade-off.

## Why
- **The control variable gets cleaner.** With a server, the app and the specs talk HTTP to a port and
  cannot know who answers. MSW in the browser needs the app (or a test fixture) to start a service
  worker before the first request, so something on the frontend knows a fake exists.
- **No new dependency.** `node:http` is enough for a fixture-backed fake, and this repo already runs
  one such server for the production build. Door 1 is not crossed for the fake itself.
- **It avoids MSW's known setup costs in this stack.** These are documented pain points, not
  measured here: Jest's jsdom environment hides the Node globals MSW 2 needs; the worker must be
  started before `bootstrapApplication` or early requests slip past it (the same kind of
  `load`-versus-render race as `.ai/run/keyboard-focus-flake/output/counts.md`); and the worker file
  and start-up code must be kept out of the production build, which this repo has no environment
  files for.
- **It's usable by hand.** A developer can point `ng serve` at the fake and click through a failure
  scenario, which MSW also allows but a Playwright-only `page.route()` fake does not.

## Trade-off
- **The fake behaviour exists twice**, as a server for the browser and as `HttpTestingController`
  expectations in Jest. Sharing the scenario fixtures limits the drift but doesn't remove it. MSW's
  one-handler-set-for-both is exactly what this gives up. **Revisit trigger:** a scenario behaves
  differently in Jest and in the browser because the two fakes drifted.
- **More moving parts at the browser layers:** a second process and port for Playwright to start,
  and an `/api` proxy in two places. Both touch gate-scope config (`e2e/playwright.config.ts`, and
  `angular.json` for the dev-server proxy), so each needs a door-7 patch the owner applies.
- **The fake and the real BFF are two TypeScript servers for one contract,** and they must stay
  independent (0007). The contract suite in item 4 is what keeps them honest.
- **Not compared:** contract-first mock servers generated from an OpenAPI file. There is no
  contract document yet; that comparison belongs to whenever one exists.

## Concept
**A control variable is only a control if swapping it requires no knowledge from the thing under
test.** A fake that lives inside the page, or a scenario switch the app reads, is part of what's being
tested. Put the fake where the real thing will be.

## What actually happened
Chat-only turn, no run: the owner compared MSW, Playwright's `page.route()`, Angular's
`HttpTestingController` and a custom fake server, then chose this. Pointers were appended to 0006 and
0007 without editing their bodies, and `docs/design/klaxon/README.md` now names the fake server.
`.ai/decisions/**` and `docs/**` are outside `GATE_SCOPE`, so no doors were crossed and no `verify.sh`
tier applies.

Deferred:
- The build itself: the contract, the fake server, the board's switch to HTTP, the proxy (door 7),
  and the cookie scenarios. It needs a brief of its own.
- The write-up (`docs/design/klaxon/klaxon-testing-lab.html`) and its claude.ai artifact still say
  MSW. Republishing the artifact is the owner's call, as in 0008.
