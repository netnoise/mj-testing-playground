import { test, expect } from '@playwright/test';

// Throwaway probe for the keyboard-focus-flake run; deleted before the run closes. The test body is
// the keyboard test from board.spec.ts up to its first focus check, unchanged. The init script
// records, inside the page and at the moment the first Tab keydown arrives, whether the All filter
// existed, so measuring adds no round trip between goto and the Tab.
test.beforeEach(async ({ page }) => {
  // PROBE_CPU_THROTTLE: Chromium's CPU throttling. Tried first; it slows the Tab's handling as much as the render.
  const throttle = Number(process.env['PROBE_CPU_THROTTLE'] ?? 0);
  if (throttle > 1) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
  }
  // PROBE_DELAY_RENDER_MS forces the race: zoneless Angular schedules its first change detection on a
  // setTimeout / requestAnimationFrame race, so delaying both during the first second delays the first render
  // past the Tab without touching anything else the test does.
  const delay = Number(process.env['PROBE_DELAY_RENDER_MS'] ?? 0);
  if (delay > 0) {
    await page.addInitScript((ms: number) => {
      const early = () => performance.now() < 1000;
      const raf = window.requestAnimationFrame.bind(window);
      const timeout = window.setTimeout.bind(window);
      window.requestAnimationFrame = (cb) => (early() ? timeout(() => raf(cb), ms) : raf(cb));
      window.setTimeout = ((fn: TimerHandler, wait?: number, ...args: unknown[]) =>
        timeout(fn, early() ? (wait ?? 0) + ms : wait, ...args)) as typeof window.setTimeout;
    }, delay);
  }
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key !== 'Tab' || w['probeAtTab']) return;
        w['probeAtTab'] = {
          allRendered: !!document.querySelector('app-board .filters button'),
          boardRendered: !!document.querySelector('app-board'),
          headingRendered: !!document.querySelector('app-board h1'),
          boardHtml: document.querySelector('app-board')?.innerHTML.slice(0, 300) ?? null,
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
  // PROBE_WITH_FIX applies the same wait the fix adds to board.spec.ts, so the forced race can be run against both.
  const allFilter = page.getByRole('button', { name: /^All/ });
  if (process.env['PROBE_WITH_FIX'] === 'heading') {
    await expect(page.getByRole('heading', { level: 1, name: 'Incident Board' })).toBeVisible();
  } else if (process.env['PROBE_WITH_FIX']) {
    await expect(allFilter).toBeVisible();
  }

  await page.keyboard.press('Tab');
  await expect(allFilter).toBeFocused();
});
