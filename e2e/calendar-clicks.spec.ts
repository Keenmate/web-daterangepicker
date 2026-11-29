import { test, expect, Page, pickerById, calendarOf, dayByDate, open, loadFixture, attachEventRecorder, getRecordedEvents } from './fixtures';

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
    // A page-level recorder: every click that reaches the document, marked whether it came from inside the calendar.
    await attachEventRecorder(page, ['click'], {
        mapDetail: (_detail: unknown, e: Event) => e.composedPath().some((n) => n instanceof HTMLElement && n.classList.contains('drp__picker')),
    });
});

/** How many clicks reached the document from inside the calendar. */
async function getCalendarClickCount(page: Page): Promise<number> {
    return (await getRecordedEvents(page, 'click')).filter((event) => event.detail === true).length;
}

test('a click on the month navigation keeps the calendar open and reaches the page listener', async ({ page }) => {
    const p = await open(page, 'range');
    await p.locator('.drp__nav--next').first().click();
    await expect(calendarOf(p)).toBeVisible();
    expect(await getCalendarClickCount(page)).toBe(1);
});

test('a first range click on a day keeps the calendar open and reaches the page listener', async ({ page }) => {
    const p = await open(page, 'range');
    await dayByDate(p, '2026-05-12').click();
    await expect(calendarOf(p)).toBeVisible();
    expect(await getCalendarClickCount(page)).toBe(1);
});

test('a click outside still closes it (and is not counted as a calendar click)', async ({ page }) => {
    const p = await open(page, 'range');
    await page.locator('h1').click();
    await expect(calendarOf(p)).toBeHidden();
    expect(await getCalendarClickCount(page)).toBe(0);
});
