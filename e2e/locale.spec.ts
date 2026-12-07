import { test, expect, Page, Locator, pickerById, calendarOf, inputOf, open, loadFixture, attachEventRecorder, getRecordedEvents } from './fixtures';

/**
 * locale (Intl names), labels, monthNames override, week-start-day.
 *
 * Fixture: test/locale.html
 */

const PAGE = 'locale';

test.beforeEach(async ({ page }) => {
    await loadFixture(page, PAGE);
});

// =============================================================================
// explicit locale
// =============================================================================

test('locale="de" uses German month names ("Juni 2026")', async ({ page }) => {
    const p = await open(page, 'de');
    await expect(p.locator('.drp__month-year').first()).toContainText('Juni 2026');
});

test('locale="de" uses German weekday headers (Mo Di Mi Do Fr Sa So)', async ({ page }) => {
    const p = await open(page, 'de');
    // Weekday header row text. Don't pin exact spacing/order — just spot
    // a few German abbreviations.
    const weekdays = await p.locator('.drp__weekdays').first().innerText();
    expect(weekdays).toMatch(/Mo/i);
    expect(weekdays).toMatch(/Di/i);
    expect(weekdays).toMatch(/Fr/i);
});

// =============================================================================
// labels
// =============================================================================

test('labels overrides individual button labels (Today → "Jump"); the rest stay English', async ({ page }) => {
    const p = await open(page, 'custom-strings');

    await expect(p.locator('.drp__button--today')).toHaveText('Jump');
    await expect(p.locator('.drp__button--clear')).toHaveText('Clear');
});

test('labels: "" renders an empty label, undefined falls back to the English default', async ({ page }) => {
    const p = pickerById(page, 'custom-strings');
    await p.evaluate((el: any) => { el.labels = { 'buttons.today': '', 'buttons.clear': undefined }; return el.whenSettled(); });
    await p.evaluate((el: any) => el.open());
    await expect(p.locator('.drp__button--today')).toHaveText('');
    await expect(p.locator('.drp__button--clear')).toHaveText('Clear');
});

test('labels: the input ✕ (ariaLabels.clear) follows a customized buttons.clear; its own key wins', async ({ page }) => {
    const p = pickerById(page, 'custom-strings');
    const clear = p.locator('.drp__input-clear');
    await expect(clear).toHaveAttribute('aria-label', 'Clear');
    await p.evaluate((el: any) => { el.labels = { 'buttons.clear': 'Vymazat' }; return el.whenSettled(); });
    await expect(clear).toHaveAttribute('aria-label', 'Vymazat');
    await p.evaluate((el: any) => { el.labels = { 'buttons.clear': 'Vymazat', 'ariaLabels.clear': 'Smazat datum' }; return el.whenSettled(); });
    await expect(clear).toHaveAttribute('aria-label', 'Smazat datum');
});

test('labels: a content label may carry HTML; {ctx.count} values are interpolated as text', async ({ page }) => {
    const p = await open(page, 'labels-attr');
    await p.evaluate((el: any) => { el.labels = { 'labels.days': '<b class="x-days">{ctx.count}</b> days' }; return el.whenSettled(); });
    await p.evaluate((el: any) => el.open());
    await p.locator('.drp__day[data-date="2026-06-10"]').click();
    await p.locator('.drp__day[data-date="2026-06-13"]').click();
    await expect(p.locator('.drp__summary b.x-days')).toHaveText('4');
});

test('locale="de" translates only Intl names — UI strings stay English without labels', async ({ page }) => {
    const p = await open(page, 'de');
    await expect(p.locator('.drp__button--today')).toHaveText('Today');
});

test('labels JSON attribute: {ctx.*} placeholders in the range summary, live update keeps the selection', async ({ page }) => {
    const p = await open(page, 'labels-attr');
    await p.locator('.drp__day[data-date="2026-06-10"]').click();
    await p.locator('.drp__day[data-date="2026-06-13"]').click();
    await expect(p.locator('.drp__summary')).toContainText('4 Tage');
    await expect(p.locator('.drp__summary')).toContainText('3 Nächte');
    await p.evaluate((el: any) => { el.labels = { 'labels.days': '{ctx.count} dní', 'labels.nights': '{ctx.count} nocí' }; return el.whenSettled(); });
    await p.evaluate((el: any) => el.open());
    await expect(p.locator('.drp__summary')).toContainText('4 dní');
    expect(await p.evaluate((el: any) => el.selectedRanges.length)).toBe(1);
});

// =============================================================================
// monthNames override
// =============================================================================

test('monthNames override replaces the localized month names with the supplied array', async ({ page }) => {
    const p = await open(page, 'numeric-months');

    // June (index 5) → '06'
    await expect(p.locator('.drp__month-year').first()).toContainText('06 2026');
});

// =============================================================================
// week-start-day
// =============================================================================

test('week-start-day="0": first weekday header column is Sunday', async ({ page }) => {
    const p = await open(page, 'sunday');

    const firstWeekday = p.locator('.drp__weekdays > *').first();
    await expect(firstWeekday).toContainText(/Sun|Sun\.|Sunday|Su/i);
});

test('week-start-day="1": first weekday header column is Monday', async ({ page }) => {
    const p = await open(page, 'monday');

    const firstWeekday = p.locator('.drp__weekdays > *').first();
    await expect(firstWeekday).toContainText(/Mon|Mon\.|Monday|Mo/i);
});

test('week-start-day auto follows the locale input, not the browser language', async ({ page }) => {
    // Pin the browser to a Sunday-first language so the locale input is what decides.
    await page.addInitScript(() => Object.defineProperty(navigator, 'language', { get: () => 'en-US' }));
    await loadFixture(page, PAGE);
    const de = await open(page, 'de-auto-week');
    await expect(de.locator('.drp__weekdays > *').first()).toContainText(/^\s*Mo/i);
    await page.keyboard.press('Escape');
    const us = await open(page, 'us-auto-week');
    await expect(us.locator('.drp__weekdays > *').first()).toContainText(/^\s*Su/i);
});

test('a live locale change moves an auto week start', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'language', { get: () => 'en-US' }));
    await loadFixture(page, PAGE);
    const p = pickerById(page, 'us-auto-week');
    await p.evaluate(async (el: any) => { el.locale = 'de'; await el.whenSettled(); });
    await open(page, 'us-auto-week');
    await expect(p.locator('.drp__weekdays > *').first()).toContainText(/^\s*Mo/i);
});

// =============================================================================
// month-names attribute (pipe-delimited)
// =============================================================================

test('month-names attribute overrides month header (June → "Červen")', async ({ page }) => {
    const p = await open(page, 'month-names-attr');

    await expect(p.locator('.drp__month-year').first()).toContainText('Červen 2026');
});

test('month / weekday names are plain text: markup in a name is shown escaped, never parsed (weekday header + rolling month list)', async ({ page }) => {
    const evil = '<img src=x onerror="window.fixture.drpXss=1">';
    await pickerById(page, 'monday').evaluate(async (el: any, name: string) => {
        el.monthNames = Array.from({ length: 12 }, (_, i) => i === 5 ? name : `M${i + 1}`);
        el.weekdayNames = Array.from({ length: 7 }, (_, i) => i === 1 ? name : `D${i}`);
        await el.whenSettled();
    }, evil);
    const p = await open(page, 'monday');
    const cal = calendarOf(p);
    // week-start-day="1" → Monday ([1]) is the first column.
    await expect(p.locator('.drp__weekdays > *').first()).toHaveText(evil);

    await p.locator('.drp__month-year').first().click();
    const june = p.locator('.drp__rolling-item[data-month="5"] .drp__rolling-item-text').first();
    await expect(june).toHaveText(evil);

    expect(await cal.locator('img').count()).toBe(0);
    expect(await page.evaluate(() => (window as any).fixture.drpXss)).toBeUndefined();
});

// =============================================================================
// weekday-names attribute (pipe-delimited, Sunday-first, rotated by week-start-day)
// =============================================================================

test('weekday-names attribute + week-start-day="0": first column is the [0] entry ("Ne")', async ({ page }) => {
    const p = await open(page, 'weekday-names-attr');

    const firstWeekday = p.locator('.drp__weekdays > *').first();
    await expect(firstWeekday).toHaveText('Ne');
});

test('weekday-names is Sunday-indexed: week-start-day="3" rotates to Wednesday ([3] = "St")', async ({ page }) => {
    const p = await open(page, 'weekday-names-wed');

    const cols = p.locator('.drp__weekdays > *');
    // Sunday-first list "Ne|Po|Út|St|Čt|Pá|So" rotated by 3 → St Čt Pá So Ne Po Út
    await expect(cols.nth(0)).toHaveText('St');
    await expect(cols.nth(1)).toHaveText('Čt');
    await expect(cols.nth(6)).toHaveText('Út');
});

test('weekday-names with wrong segment count is ignored (falls back to locale names)', async ({ page }) => {
    const p = await open(page, 'weekday-names-bad');

    const firstWeekday = p.locator('.drp__weekdays > *').first();
    // Bad "Po|Út|St" (3 segments) is dropped → English Sunday-first fallback.
    await expect(firstWeekday).toContainText(/Sun|Su/i);
    await expect(firstWeekday).not.toHaveText('Po');
});

test('malformed weekday-names / month-names / week-start-day / disabled-weekdays are refused through core (input-rejected), previous value kept', async ({ page }) => {
    const p = pickerById(page, 'monday');
    await attachEventRecorder(p, ['input-rejected'], { mapDetail: (d: any) => d.configKey });
    const result = await p.evaluate(async (el: any) => {
        el.setAttribute('weekday-names', 'Po|Út|St');
        el.setAttribute('month-names', 'A|B');
        el.setAttribute('week-start-day', '9');
        el.setAttribute('disabled-weekdays', '1,9');
        await el.whenSettled();
        return { weekStartDay: el.weekStartDay, disabledWeekdays: el.disabledWeekdays ?? null };
    });
    expect((await getRecordedEvents(page, 'input-rejected')).map((event) => event.detail)).toEqual(['weekdayNames', 'monthNames', 'weekStartDay', 'disabledWeekdays']);
    expect(result.weekStartDay).toBe(1);
    expect(result.disabledWeekdays).toBeNull();
});

test('labels with a non-string value are refused through core isLabels (input-rejected), previous labels kept', async ({ page }) => {
    const p = pickerById(page, 'monday');
    await attachEventRecorder(p, ['input-rejected'], { mapDetail: (d: any) => d.configKey });
    const result = await p.evaluate(async (el: any) => {
        el.labels = { 'buttons.today': 'Dnes' };
        await el.whenSettled();
        el.setAttribute('labels', '{"buttons.today":5}');
        el.labels = { 'buttons.today': { text: 'x' } };
        await el.whenSettled();
        return el.labels;
    });
    expect((await getRecordedEvents(page, 'input-rejected')).map((event) => event.detail)).toEqual(['labels', 'labels']);
    expect(result).toEqual({ 'buttons.today': 'Dnes' });
});

// =============================================================================
// locale="auto" / week-start-day="auto" follow the browser locale
// =============================================================================

test.describe('auto locale in a de-DE browser', () => {
    test.use({ locale: 'de-DE' });

    test('German month and weekday names, Monday first', async ({ page }) => {
        const p = await open(page, 'auto');
        await expect(p.locator('.drp__month-year').first()).toContainText('Juni 2026');
        await expect(p.locator('.drp__weekdays > *').first()).toContainText(/^Mo/);
        await expect(p.locator('.drp__weekdays > *').last()).toContainText(/^So/);
    });
});

test.describe('auto locale in an en-US browser', () => {
    test.use({ locale: 'en-US' });

    test('English names, Sunday first', async ({ page }) => {
        const p = await open(page, 'auto');
        await expect(p.locator('.drp__month-year').first()).toContainText('June 2026');
        await expect(p.locator('.drp__weekdays > *').first()).toContainText(/^Su/);
    });
});
