import { test, expect } from '@playwright/test';

// Throwaway probe for the keyboard-focus-flake run; deleted before the run closes. The test body is
// the keyboard test from board.spec.ts up to its first focus check, unchanged. The init script
// records, inside the page and at the moment the first Tab keydown arrives, whether the All filter
// existed, so measuring adds no round trip between goto and the Tab.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key !== 'Tab' || w['probeAtTab']) return;
        w['probeAtTab'] = {
          allRendered: !!document.querySelector('app-board .filters button'),
          boardRendered: !!document.querySelector('app-board'),
          msSinceNavStart: Math.round(performance.now()),
        };
      },
      true,
    );
  });
});

test.afterEach(async ({ page }, info) => {
  const atTab = await page.evaluate(() => (window as unknown as Record<string, unknown>)['probeAtTab'] ?? null);
  const focused = await page.evaluate(() => document.activeElement?.tagName ?? null);
  console.log('PROBE ' + JSON.stringify({ status: info.status, atTab, focusedAfter: focused }));
});

test('probe: is operable by keyboard alone (first focus check)', async ({ page }) => {
  await page.goto('/board');

  await page.keyboard.press('Tab');
  const allFilter = page.getByRole('button', { name: /^All/ });
  await expect(allFilter).toBeFocused();
});
