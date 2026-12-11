# Input (verbatim, 2026-12-11)

Asked, while opening the keyboard-focus-flake run, which browser to use since `~/Library/Caches/ms-playwright` is gone:

> e2e should be its own package with everything it needs

Then, choosing the order:

> Brief e2e package first

Passed to /brief as:

> Make e2e its own package with everything it needs: its own package.json with @playwright/test, and its browser installed inside it, so a clean checkout runs the e2e suite without a global Playwright cache. Prerequisite for the keyboard-focus-flake run.
