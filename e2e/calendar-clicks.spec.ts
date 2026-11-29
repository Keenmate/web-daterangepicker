import { test, expect, pickerById, calendarOf, dayByDate, open, loadFixture } from './fixtures';

/**
 * Clicks inside the calendar: core's overlay tree decides the outside click, so the
 * calendar no longer stops their propagation — a click inside keeps the floating
 * calendar open AND reaches page-level click listeners.
 *
 * Fixture: test/calendar-clicks.html (clock pinned to 2026-05-22 10:00:00).
 */

const PAGE = 'calendar-clicks';

test.beforeEach(async ({ page }) => {
    await loadFixture(page, PAGE);
    // A page-level listener records every click that reaches the document from inside the calendar.
    await page.evaluate(() => {
        (window as any).fixture.calendarClicks = 0;
        document.addEventListener('click', (e) => {
            if (e.composedPath().some((n) => n instanceof HTMLElement && n.classList.contains('drp__picker'))) {
                (window as any).fixture.calendarClicks++;
            }
        });
    });
});

test('a click on the month navigation keeps the calendar open and reaches the page listener', async ({ page }) => {
    const p = await open(page, 'range');
    await p.locator('.drp__nav--next').first().click();
    await expect(calendarOf(p)).toBeVisible();
    expect(await page.evaluate(() => (window as any).fixture.calendarClicks)).toBe(1);
});

test('a first range click on a day keeps the calendar open and reaches the page listener', async ({ page }) => {
    const p = await open(page, 'range');
    await dayByDate(p, '2026-05-12').click();
    await expect(calendarOf(p)).toBeVisible();
    expect(await page.evaluate(() => (window as any).fixture.calendarClicks)).toBe(1);
});

test('a click outside still closes it (and is not counted as a calendar click)', async ({ page }) => {
    const p = await open(page, 'range');
    await page.locator('h1').click();
    await expect(calendarOf(p)).toBeHidden();
    expect(await page.evaluate(() => (window as any).fixture.calendarClicks)).toBe(0);
});
