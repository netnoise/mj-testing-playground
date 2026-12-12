# Input (2026-12-11)

From the approved roadmap plan, step 1, and the user's answer to "When should the five findings be re-run on the e2e package's pinned browser?":

> Before the HTTP switch (Recommended)

Passed to /brief as:

> replay-on-pinned-browser: re-run the recorded Klaxon findings' replay.sh scripts on the e2e package's pinned Chromium 1248, before the HTTP switch rewrites the code their mutation patches apply to. The replays still call npx playwright from the root, which broke when #46 moved Playwright into e2e/. Report every cell that moved.
