import { test, expect, Page, Locator, pickerById, calendarOf, dayByDate, inputOf, loadFixture, attachEventRecorder, getRecordedEvents, getRecordedCalls } from './fixtures';

/**
 * A day disabled ONLY through its metadata (a `specialDates` member, `getDateMetadataCallback`)
 * behaves exactly like a date-rule-disabled one (`disabledDates`) on every path: keyboard focus
 * skips it, it can't be selected, and it blocks / splits a range per `disabledDatesHandling`
 * (one question — `isDayDisabled()`).
 *
 * Fixture: test/metadata-disabled.html
 */

const PAGE = 'metadata-disabled';

async function open(page: Page, id: string): Promise<Locator> {
    const p = pickerById(page, id);
    // A change is recorded as its `dates` (day numbers) — the one field the specs read.
    await attachEventRecorder(p, ['change'], { mapDetail: (d: any) => ({ dates: d.dates?.map((date: Date) => date.getDate()) }) });
    await inputOf(p).click();
    await expect(calendarOf(p)).toBeVisible();
    return p;
}

test.beforeEach(async ({ page }) => {
    await loadFixture(page, PAGE);
});

for (const id of ['kb-rule', 'kb-special', 'kb-callback']) {
    test(`${id}: the disabled days render disabled`, async ({ page }) => {
        const p = await open(page, id);
        await expect(dayByDate(p, '2026-06-02')).toHaveClass(/drp__day--disabled/);
        await expect(dayByDate(p, '2026-06-03')).toHaveAttribute('aria-disabled', 'true');
    });

    test(`${id}: arrow keys skip the disabled days; Enter selects the day focus landed on`, async ({ page }) => {
        const p = await open(page, id);
        await page.keyboard.press('ArrowRight'); // June 1 + 1 = June 2 (disabled) → skips to June 4
        await expect(p.locator('.drp__day--focused')).toHaveAttribute('data-date', '2026-06-04');
        await page.keyboard.press('ArrowLeft'); // June 3 / 2 disabled → June 1
        await expect(p.locator('.drp__day--focused')).toHaveAttribute('data-date', '2026-06-01');
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('Enter');
        await expect(inputOf(p)).toHaveValue('2026-06-04');
    });

    test(`${id}: a click on a disabled day selects nothing`, async ({ page }) => {
        const p = await open(page, id);
        await dayByDate(p, '2026-06-02').click({ force: true });
        await expect(inputOf(p)).toHaveValue('');
    });
}

for (const kind of ['special', 'callback']) {
    test(`prevent-${kind}: a range across the metadata-disabled gap is refused`, async ({ page }) => {
        const p = await open(page, `prevent-${kind}`);
        await dayByDate(p, '2026-06-10').click();
        await dayByDate(p, '2026-06-15').click();
        expect(await inputOf(p).inputValue()).not.toMatch(/2026-06-15/);
        await expect(calendarOf(p)).toBeVisible();
    });

    test(`block-${kind}: the range end snaps to the last enabled day before the metadata-disabled gap`, async ({ page }) => {
        const p = await open(page, `block-${kind}`);
        await dayByDate(p, '2026-06-10').click();
        await dayByDate(p, '2026-06-15').click();
        await expect(inputOf(p)).toHaveValue('2026-06-10 - 2026-06-11');
    });

    test(`individual-${kind}: change.detail.dates leaves the metadata-disabled days out`, async ({ page }) => {
        const p = await open(page, `individual-${kind}`);
        await dayByDate(p, '2026-06-10').click();
        await dayByDate(p, '2026-06-15').click();
        await expect.poll(async () => (await getRecordedEvents<any>(page, { name: 'change', currentTarget: `#individual-${kind}` })).at(-1)?.detail.dates).toEqual([10, 11, 14, 15]);
    });

    test(`drag-${kind}: dropping the range start on a metadata-disabled day snaps it to an enabled day`, async ({ page }) => {
        const p = await open(page, `drag-${kind}`);
        const from = (await dayByDate(p, '2026-06-14').boundingBox())!;
        const to = (await dayByDate(p, '2026-06-13').boundingBox())!;
        await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
        await page.mouse.down();
        await page.mouse.move(from.x + from.width / 2 - 10, from.y + from.height / 2, { steps: 2 });
        await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
        await page.mouse.up();
        await expect.poll(() => p.evaluate((el: any) => el.selectedStartDate?.getDate())).toBe(14);
        expect(await p.evaluate((el: any) => el.selectedEndDate?.getDate())).toBe(18);
    });
}

test('getDateMetadataCallback is asked for rendered days only (range gaps, keyboard, month navigation)', async ({ page }) => {
    const p = await open(page, 'block-callback');
    const renderedDays = () => p.evaluate((el: any) =>
        [...el.shadowRoot.querySelectorAll('.drp__day')].map((c: HTMLElement) => c.dataset.date as string));
    await page.keyboard.press('ArrowRight');
    await dayByDate(p, '2026-06-10').click();
    await dayByDate(p, '2026-06-15').click();
    await inputOf(p).click();
    const before = await renderedDays();
    await p.locator('.drp__nav--next[data-month-index="0"]').click(); // the next month's navigability: its days aren't rendered
    await expect(dayByDate(p, '2026-07-15')).toBeVisible();
    const rendered = new Set([...before, ...await renderedDays()]);
    const asked = [...new Set((await getRecordedCalls<[string]>(page, 'block-callback.getDateMetadataCallback')).map((call) => call.args[0]))];
    expect(asked.length).toBeGreaterThan(0);
    expect(asked.filter(d => !rendered.has(d))).toEqual([]);
});
