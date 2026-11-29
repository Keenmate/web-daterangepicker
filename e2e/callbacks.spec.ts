import {
    test, expect, Page, Locator, pickerById, calendarOf, dayByDate, inputOf, open, loadFixture,
    expectUnchanged, getRecordedCalls,
} from './fixtures';

/**
 * Custom rendering + lifecycle callbacks:
 *   - renderDayContentCallback augments a day cell
 *   - getMonthHeaderCallback rewrites the per-month header text
 *   - beforeSelectCallback can reject a selection (returns false)
 *   - beforeMonthChangeCallback can block navigation (returns false)
 *   - getDateMetadataCallback can disable a date dynamically
 *
 * Fixture: test/callbacks.html
 */

const PAGE = 'callbacks';

/** How often #before-month-slow's beforeMonthChangeCallback ran. */
async function getMonthChangeCallCount(page: Page): Promise<number> {
    return (await getRecordedCalls(page, 'beforeMonthChangeCallback')).length;
}

test.beforeEach(async ({ page }) => {
    await loadFixture(page, PAGE);
});

// =============================================================================
// renderDayContentCallback
// =============================================================================

test('renderDayContentCallback appends additional HTML into the matched day cell', async ({ page }) => {
    const p = await open(page, 'content');

    // Day 15 should have our mark element inside it.
    await expect(dayByDate(p, '2026-06-15').locator('[data-testid="mark"]')).toBeVisible();
    // Day 14 (not 15) should NOT have the mark.
    await expect(dayByDate(p, '2026-06-14').locator('[data-testid="mark"]')).toHaveCount(0);
});

// =============================================================================
// render*Callback results (core renderSlot): string = HTML, Node = mounted,
// null / undefined = the default, false = hidden
// =============================================================================

test('renderDayCallback: false hides the content, null draws the default, a string is HTML, a Node is mounted', async ({ page }) => {
    const p = pickerById(page, 'slot-results');
    await p.evaluate((el: any) => {
        el.renderDayCallback = ({ dayNumber }: any) => {
            if (dayNumber === 15) return false;
            if (dayNumber === 16) return null;
            if (dayNumber === 17) return '<b data-testid="html">17!</b>';
            if (dayNumber === 18) { const i = document.createElement('i'); i.dataset.testid = 'node'; i.textContent = '18?'; return i; }
            return undefined;
        };
        return el.whenSettled();
    });
    await expect(dayByDate(p, '2026-06-15')).toHaveCount(1);
    await expect(dayByDate(p, '2026-06-15')).toHaveText('');
    await expect(dayByDate(p, '2026-06-16')).toHaveText('16');
    await expect(dayByDate(p, '2026-06-17').locator('[data-testid="html"]')).toHaveText('17!');
    await expect(dayByDate(p, '2026-06-18').locator('[data-testid="node"]')).toHaveText('18?');
    await expect(dayByDate(p, '2026-06-19')).toHaveText('19');
});

test('renderSummaryCallback: false hides the summary, null draws the default', async ({ page }) => {
    const p = pickerById(page, 'slot-results');
    const summary = p.locator('.drp__summary');
    await p.evaluate((el: any) => { (window as any).fixture.summary = false; el.renderSummaryCallback = () => (window as any).fixture.summary; return el.whenSettled(); });
    await dayByDate(p, '2026-06-10').click();
    await dayByDate(p, '2026-06-12').click();
    await expect(summary).toHaveClass(/drp__summary--visible/); // a range is picked …
    await expect(summary).toHaveAttribute('hidden', '');       // … but the callback hid the block
    await expect(summary).toBeHidden();

    await p.evaluate(() => { (window as any).fixture.summary = null; });
    await dayByDate(p, '2026-06-20').click();
    await dayByDate(p, '2026-06-23').click();
    await expect(summary).toBeVisible();
    await expect(summary).toContainText('4');
    await expect(summary).toContainText('3');
});

// =============================================================================
// getMonthHeaderCallback
// =============================================================================

test('getMonthHeaderCallback overrides the month-year header text', async ({ page }) => {
    const p = await open(page, 'header');

    await expect(p.locator('.drp__month-year').first()).toContainText('❄ June 2026 ❄');
});

// =============================================================================
// beforeSelectCallback
// =============================================================================

test('beforeSelectCallback returning false rejects the selection (input stays empty)', async ({ page }) => {
    const p = await open(page, 'before-select');

    // Day 13 is configured for rejection.
    await dayByDate(p, '2026-06-13').click();

    // Selection is not committed.
    await expect(inputOf(p)).toHaveValue('');
});

test('beforeSelectCallback accepts non-rejected days normally', async ({ page }) => {
    const p = await open(page, 'before-select');

    await dayByDate(p, '2026-06-14').click();
    await expect(inputOf(p)).toHaveValue('2026-06-14');
});

// =============================================================================
// beforeMonthChangeCallback
// =============================================================================

test('beforeMonthChangeCallback returning false prevents navigation to the target month', async ({ page }) => {
    const p = await open(page, 'before-month');

    // June → July is allowed.
    await p.locator('.drp__nav--next[data-month-index="0"]').click();
    await expect(p.locator('.drp__month-year').first()).toContainText(/July\s+2026/);

    // July → August is blocked.
    await p.locator('.drp__nav--next[data-month-index="0"]').click();
    await expect(p.locator('.drp__month-year').first()).toContainText(/July\s+2026/);
});

// One month change at a time (core createAsyncRunner 'exclusive'): clicks / keys while a
// slow async beforeMonthChangeCallback runs are refused, not stacked.
test('rapid next clicks during a slow async beforeMonthChangeCallback move one month only', async ({ page }) => {
    const p = await open(page, 'before-month-slow');
    const next = p.locator('.drp__nav--next[data-month-index="0"]');
    const title = p.locator('.drp__month-year').first();

    // The loader may cover the nav while the callback runs — click the button directly.
    for (let i = 0; i < 4; i++) await next.evaluate((el: HTMLElement) => el.click());
    await page.keyboard.press('PageDown');
    expect(await getMonthChangeCallCount(page)).toBe(1);
    await expect(title).toContainText(/June\s+2026/);

    await page.evaluate(() => (window as any).fixture.releaseMonthChange(true));
    await expect(title).toContainText(/July\s+2026/);
    // Settled: the refused clicks didn't queue — still one call, still July.
    const settled = await expectUnchanged(async () => ({ calls: await getMonthChangeCallCount(page), title: await title.textContent() }));
    expect(settled.calls).toBe(1);
    expect(settled.title).toMatch(/July\s+2026/);

    // The runner is free again: the next click starts a new change.
    await next.evaluate((el: HTMLElement) => el.click());
    await expect.poll(() => getMonthChangeCallCount(page)).toBe(2);
    await page.evaluate(() => (window as any).fixture.releaseMonthChange(true));
    await expect(title).toContainText(/August\s+2026/);
});

test('a slow async beforeMonthChangeCallback refusing keeps the month (clicks meanwhile ignored)', async ({ page }) => {
    const p = await open(page, 'before-month-slow');
    const next = p.locator('.drp__nav--next[data-month-index="0"]');
    const title = p.locator('.drp__month-year').first();

    await next.evaluate((el: HTMLElement) => el.click());
    await next.evaluate((el: HTMLElement) => el.click());
    await page.evaluate(() => (window as any).fixture.releaseMonthChange(false));
    // The refusal leaves June, and the click made meanwhile never starts a second change.
    const settled = await expectUnchanged(async () => ({ calls: await getMonthChangeCallCount(page), title: await title.textContent() }));
    expect(settled.title).toMatch(/June\s+2026/);
    expect(settled.calls).toBe(1);
});

// BG7: a keyboard month change refocuses AFTER the new month renders (on the month-change
// promise), not on a timer that fires while a slow beforeMonthChangeCallback still runs.
test('keyboard month change during a slow async beforeMonthChangeCallback focuses the day of the NEW month (PageDown + arrow across the edge)', async ({ page }) => {
    const p = await open(page, 'before-month-slow');
    const title = p.locator('.drp__month-year').first();
    await dayByDate(p, '2026-06-08').evaluate((el: HTMLElement) => el.focus());
    await expect(dayByDate(p, '2026-06-08')).toBeFocused();

    await page.keyboard.press('PageDown');
    await expect.poll(() => getMonthChangeCallCount(page)).toBe(1);
    // While the callback runs nothing moves (the old refocus was a setTimeout(0)).
    const pending = await expectUnchanged(async () => ({
        title: await title.textContent(),
        isFocused: await dayByDate(p, '2026-06-08').evaluate((el) => el.matches(':focus')),
    }));
    expect(pending.title).toMatch(/June\s+2026/);
    expect(pending.isFocused).toBe(true);
    await page.evaluate(() => (window as any).fixture.releaseMonthChange(true));
    await expect(title).toContainText(/July\s+2026/);
    await expect(p.locator('.drp__day--focused')).toHaveCount(1);
    await expect(dayByDate(p, '2026-07-08')).toHaveClass(/drp__day--focused/);
    await expect(dayByDate(p, '2026-07-08')).toBeFocused();

    // The day index is clamped to the NEW (shorter) month: July 31 → PageUp → June 30.
    await page.keyboard.press('End');
    await expect(dayByDate(p, '2026-07-31')).toBeFocused();
    await page.keyboard.press('PageUp');
    await expect.poll(() => getMonthChangeCallCount(page)).toBe(2); // the gate for June is the one released
    await page.evaluate(() => (window as any).fixture.releaseMonthChange(true));
    await expect(title).toContainText(/June\s+2026/);
    await expect(p.locator('.drp__day--focused')).toHaveCount(1);
    await expect(dayByDate(p, '2026-06-30')).toBeFocused();

    // The roving grid's month edge (boundaryCallback → moveFocus): the same weekday is computed
    // from the NEW month — ArrowDown from Tue June 30 lands on Tue July 7.
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => getMonthChangeCallCount(page)).toBe(3);
    await page.evaluate(() => (window as any).fixture.releaseMonthChange(true));
    await expect(title).toContainText(/July\s+2026/);
    await expect(p.locator('.drp__day--focused')).toHaveCount(1);
    await expect(dayByDate(p, '2026-07-07')).toBeFocused();
});

// =============================================================================
// Render-callback ctx: labels / isReadonly / isDisabled (the component's state) +
// isDayDisabled (the day's), re-run in place when the component state changes
// =============================================================================

/**
 * Install recording render callbacks on #render-ctx; each shows `<today label>|<isReadonly>|<isDisabled>`.
 * The day-content and metadata callbacks are call recorders (window.fixture.kit): renderDayContentCallback
 * records [dateString, tag, isDayDisabled], getDateMetadataCallback [tag].
 */
async function installRenderCtxCallbacks(p: Locator) {
    await p.evaluate((el: any) => {
        const { createCallRecorder } = (window as any).fixture.kit;
        const tag = (ctx: any) => `${ctx.labels.text('buttons.today')}|${ctx.isReadonly}|${ctx.isDisabled}`;
        el.getMonthHeaderCallback = (ctx: any) => `H:${tag(ctx)}`;
        el.renderDayContentCallback = createCallRecorder(
            'renderDayContentCallback',
            (ctx: any) => (ctx.dayNumber === 15 ? `<i data-testid="ctx">${tag(ctx)}</i>` : null),
            { mapArgs: (ctx: any) => [ctx.dateString, tag(ctx), ctx.isDayDisabled], shouldPrintToLog: false },
        );
        el.getDateMetadataCallback = createCallRecorder(
            'getDateMetadataCallback',
            (ctx: any) => (ctx.dayNumber === 17 ? { isDayDisabled: true } : null),
            { mapArgs: (ctx: any) => [tag(ctx)], shouldPrintToLog: false },
        );
        el.renderSummaryCallback = (ctx: any) => `<b data-testid="sum">S:${tag(ctx)}</b>`;
        el.minDate = '2026-06-05';
        return el.whenSettled();
    });
}

test('render callbacks get labels / isReadonly / isDisabled; DayContext.isDayDisabled is the day', async ({ page }) => {
    const p = pickerById(page, 'render-ctx');
    await installRenderCtxCallbacks(p);
    await dayByDate(p, '2026-06-10').click();
    await dayByDate(p, '2026-06-12').click();

    await expect(p.locator('.drp__month-year').first()).toHaveText('H:Today|false|false');
    await expect(dayByDate(p, '2026-06-15').locator('[data-testid="ctx"]')).toHaveText('Today|false|false');
    await expect(p.locator('[data-testid="sum"]')).toHaveText('S:Today|false|false');
    expect((await getRecordedCalls<[string]>(page, 'getDateMetadataCallback')).at(-1)!.args[0]).toBe('Today|false|false');

    /** The context the day's last render saw. */
    const day = async (dateString: string) => {
        const calls = await getRecordedCalls<[string, string, boolean]>(page, 'renderDayContentCallback');
        const [, dayTag, isDayDisabled] = calls.filter((call) => call.args[0] === dateString).at(-1)!.args;
        return { tag: dayTag, isDayDisabled };
    };
    expect((await day('2026-06-04')).isDayDisabled).toBe(true);   // before minDate
    expect((await day('2026-06-15')).isDayDisabled).toBe(false);
    // The metadata's `isDayDisabled` disables the day cell.
    await expect(dayByDate(p, '2026-06-17')).toHaveClass(/drp__day--disabled/);
});

test('render callbacks re-run in place when readonly / disabled / labels change; the selection stays', async ({ page }) => {
    const p = pickerById(page, 'render-ctx');
    await installRenderCtxCallbacks(p);
    await dayByDate(p, '2026-06-10').click();
    await dayByDate(p, '2026-06-12').click();
    const header = p.locator('.drp__month-year').first();
    const mark = dayByDate(p, '2026-06-15').locator('[data-testid="ctx"]');
    const sum = p.locator('[data-testid="sum"]');

    await p.evaluate((el: any) => { el.isReadonly = true; return el.whenSettled(); });
    await expect(header).toHaveText('H:Today|true|false');
    await expect(mark).toHaveText('Today|true|false');
    await expect(sum).toHaveText('S:Today|true|false');

    await p.evaluate((el: any) => { el.isReadonly = false; el.isDisabled = true; return el.whenSettled(); });
    await expect(header).toHaveText('H:Today|false|true');
    await expect(mark).toHaveText('Today|false|true');
    await expect(sum).toHaveText('S:Today|false|true');

    await p.evaluate((el: any) => { el.isDisabled = false; el.labels = { 'buttons.today': 'Heute' }; return el.whenSettled(); });
    await expect(header).toHaveText('H:Heute|false|false');
    await expect(mark).toHaveText('Heute|false|false');
    await expect(sum).toHaveText('S:Heute|false|false');

    // In place: the picked range survived every re-run.
    await expect(dayByDate(p, '2026-06-10')).toHaveClass(/drp__day--range-start/);
    await expect(dayByDate(p, '2026-06-12')).toHaveClass(/drp__day--range-end/);
});

test('a disabled <fieldset> shows as ctx.isDisabled (the effective state)', async ({ page }) => {
    const p = pickerById(page, 'render-ctx');
    await installRenderCtxCallbacks(p);
    await p.evaluate((el: any) => {
        const fs = document.createElement('fieldset');
        el.parentElement.insertBefore(fs, el);
        fs.appendChild(el);
        fs.disabled = true;
        return el.whenSettled();
    });
    await expect(p.locator('.drp__month-year').first()).toHaveText('H:Today|false|true');
    expect(await p.evaluate((el: any) => el.isDisabled)).toBe(false);
});

// =============================================================================
// getDateMetadataCallback
// =============================================================================

test('getDateMetadataCallback can mark an individual date disabled via {isDayDisabled:true}', async ({ page }) => {
    const p = await open(page, 'metadata');

    await expect(dayByDate(p, '2026-06-17')).toHaveClass(/drp__day--disabled/);
    // Adjacent day is still enabled.
    await expect(dayByDate(p, '2026-06-18')).not.toHaveClass(/drp__day--disabled/);
});

// =============================================================================
// beforeSelectCallback → DateRange[] (multi-range result)
// =============================================================================

test('beforeSelectCallback returning DateRange[] splits one selection into two rendered ranges', async ({ page }) => {
    const p = await open(page, 'split-ranges');

    // Select Jun 10 → Jun 20; the callback carves out Jun 15.
    await dayByDate(p, '2026-06-10').click();
    await dayByDate(p, '2026-06-20').click();

    // Two range-start / range-end pairs are decorated (10..14 and 16..20).
    await expect(dayByDate(p, '2026-06-10')).toHaveClass(/drp__day--range-start/);
    await expect(dayByDate(p, '2026-06-14')).toHaveClass(/drp__day--range-end/);
    await expect(dayByDate(p, '2026-06-16')).toHaveClass(/drp__day--range-start/);
    await expect(dayByDate(p, '2026-06-20')).toHaveClass(/drp__day--range-end/);

    // Endpoints are NOT also tagged --in-range (exclusive), so they keep the solid
    // endpoint style rather than the pale in-range fill.
    await expect(dayByDate(p, '2026-06-10')).not.toHaveClass(/drp__day--in-range/);
    await expect(dayByDate(p, '2026-06-14')).not.toHaveClass(/drp__day--in-range/);
    await expect(dayByDate(p, '2026-06-16')).not.toHaveClass(/drp__day--in-range/);
    await expect(dayByDate(p, '2026-06-20')).not.toHaveClass(/drp__day--in-range/);
    // A day strictly inside a range IS in-range.
    await expect(dayByDate(p, '2026-06-12')).toHaveClass(/drp__day--in-range/);

    // The carved-out day is neither an endpoint nor in-range.
    await expect(dayByDate(p, '2026-06-15')).not.toHaveClass(/drp__day--range-start/);
    await expect(dayByDate(p, '2026-06-15')).not.toHaveClass(/drp__day--range-end/);
    await expect(dayByDate(p, '2026-06-15')).not.toHaveClass(/drp__day--in-range/);
});

test('adjustedRanges are reflected in selectedRanges and the envelope accessors', async ({ page }) => {
    const p = await open(page, 'split-ranges');

    await dayByDate(p, '2026-06-10').click();
    await dayByDate(p, '2026-06-20').click();

    const state = await p.evaluate((el: any) => {
        const iso = (d: Date | null) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : null);
        return {
            ranges: el.selectedRanges.map((r: any) => ({ start: iso(r.start), end: iso(r.end) })),
            envStart: iso(el.selectedStartDate),
            envEnd: iso(el.selectedEndDate),
        };
    });

    expect(state.ranges).toEqual([
        { start: '2026-06-10', end: '2026-06-14' },
        { start: '2026-06-16', end: '2026-06-20' },
    ]);
    // Envelope spans first start .. last end.
    expect(state.envStart).toBe('2026-06-10');
    expect(state.envEnd).toBe('2026-06-20');
});

test('starting a new range clears a prior multi-range result', async ({ page }) => {
    const p = await open(page, 'split-ranges');

    await dayByDate(p, '2026-06-10').click();
    await dayByDate(p, '2026-06-20').click();
    // Committing a range auto-closes the floating calendar; reopen for a fresh pick.
    await inputOf(p).click();
    await expect(calendarOf(p)).toBeVisible();
    // A fresh, non-straddling selection (both endpoints after the hole) stays single.
    await dayByDate(p, '2026-06-18').click();
    await dayByDate(p, '2026-06-22').click();

    // A plain single range replaces the prior 2-range result: selectedRanges reads
    // the one new range.
    const state = await p.evaluate((el: any) => {
        const iso = (d: Date | null) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : null);
        return { count: el.selectedRanges.length, start: iso(el.selectedStartDate), end: iso(el.selectedEndDate) };
    });
    expect(state.count).toBe(1);
    expect([state.start, state.end]).toEqual(['2026-06-18', '2026-06-22']);
    await expect(dayByDate(p, '2026-06-10')).not.toHaveClass(/drp__day--range-start/);
    await expect(dayByDate(p, '2026-06-18')).toHaveClass(/drp__day--range-start/);
    await expect(dayByDate(p, '2026-06-22')).toHaveClass(/drp__day--range-end/);
});

// Drag from one day to another (crossing the >5px threshold), mirroring
// e2e/drag-adjust.spec.ts's helper.
async function dragDay(page: Page, p: Locator, fromIso: string, toIso: string) {
    const from = await dayByDate(p, fromIso).boundingBox();
    const to = await dayByDate(p, toIso).boundingBox();
    expect(from).not.toBeNull();
    expect(to).not.toBeNull();
    const fromCx = from!.x + from!.width / 2, fromCy = from!.y + from!.height / 2;
    const toCx = to!.x + to!.width / 2, toCy = to!.y + to!.height / 2;
    await page.mouse.move(fromCx, fromCy);
    await page.mouse.down();
    await page.mouse.move(fromCx + 10, fromCy, { steps: 2 }); // cross drag threshold
    await page.mouse.move(toCx, toCy, { steps: 8 });
    await page.mouse.up();
}

test('adjustedRanges also applies when the range is created by DRAGGING (not clicking)', async ({ page }) => {
    const p = await open(page, 'split-ranges');

    // Drag Jun 10 → Jun 20 in one motion; the callback carves out Jun 15.
    await dragDay(page, p, '2026-06-10', '2026-06-20');

    // Same two-range result as the click path.
    await expect(dayByDate(p, '2026-06-10')).toHaveClass(/drp__day--range-start/);
    await expect(dayByDate(p, '2026-06-14')).toHaveClass(/drp__day--range-end/);
    await expect(dayByDate(p, '2026-06-16')).toHaveClass(/drp__day--range-start/);
    await expect(dayByDate(p, '2026-06-20')).toHaveClass(/drp__day--range-end/);
    // The carved-out day is neither an endpoint nor in-range.
    await expect(dayByDate(p, '2026-06-15')).not.toHaveClass(/drp__day--range-start/);
    await expect(dayByDate(p, '2026-06-15')).not.toHaveClass(/drp__day--in-range/);

    const state = await p.evaluate((el: any) => {
        const iso = (d: Date | null) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : null);
        return {
            ranges: el.selectedRanges.map((r: any) => ({ start: iso(r.start), end: iso(r.end) })),
            envStart: iso(el.selectedStartDate),
            envEnd: iso(el.selectedEndDate),
            input: el.shadowRoot.querySelector('input').value,
        };
    });
    expect(state.ranges).toEqual([
        { start: '2026-06-10', end: '2026-06-14' },
        { start: '2026-06-16', end: '2026-06-20' },
    ]);
    expect(state.envStart).toBe('2026-06-10');
    expect(state.envEnd).toBe('2026-06-20');
    // Input reflects both snapped pieces, not the raw 06-10..06-20 span.
    expect(state.input).toBe('2026-06-10 - 2026-06-14, 2026-06-16 - 2026-06-20');
});

// =============================================================================
// Programmatic selectedRanges setter (range mode) + split-context + Apply mode
// =============================================================================

test('programmatic el.selectedRanges = [2 ranges] renders both ranges in range mode', async ({ page }) => {
    const p = await open(page, 'prog-ranges');

    await p.evaluate((el: any) => {
        el.selectedRanges = [
            { start: new Date(2026, 5, 5), end: new Date(2026, 5, 8) },
            { start: new Date(2026, 5, 20), end: new Date(2026, 5, 24) },
        ];
    });

    await expect(dayByDate(p, '2026-06-05')).toHaveClass(/drp__day--range-start/);
    await expect(dayByDate(p, '2026-06-08')).toHaveClass(/drp__day--range-end/);
    await expect(dayByDate(p, '2026-06-20')).toHaveClass(/drp__day--range-start/);
    await expect(dayByDate(p, '2026-06-24')).toHaveClass(/drp__day--range-end/);
    // The gap between the two ranges is not highlighted.
    await expect(dayByDate(p, '2026-06-12')).not.toHaveClass(/drp__day--in-range/);

    // Envelope spans first-start .. last-end.
    const env = await p.evaluate((el: any) => {
        const iso = (d: Date | null) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : null);
        return { s: iso(el.selectedStartDate), e: iso(el.selectedEndDate) };
    });
    expect([env.s, env.e]).toEqual(['2026-06-05', '2026-06-24']);
});

test('beforeSelectCallback receives ctx.subRanges and ctx.enabledDates in split mode', async ({ page }) => {
    const p = await open(page, 'split-inspect');

    // 06-10 (Wed) → 06-18 (Thu); Sat 06-13 + Sun 06-14 are disabled weekends.
    await dayByDate(p, '2026-06-10').click();
    await dayByDate(p, '2026-06-18').click();

    await expect.poll(async () => (await getRecordedCalls(page, 'beforeSelectCallback')).length).toBe(1);
    const [{ args: [ctx] }] = await getRecordedCalls<[any]>(page, 'beforeSelectCallback');
    expect(ctx.hasSubRanges).toBe(true);
    expect(ctx.subRanges).toEqual([
        { start: '2026-06-10', end: '2026-06-12' },
        { start: '2026-06-15', end: '2026-06-18' },
    ]);
    // Enabled days = the two segments' weekdays (weekend carved out).
    expect(ctx.enabledDates).toEqual([
        '2026-06-10', '2026-06-11', '2026-06-12',
        '2026-06-15', '2026-06-16', '2026-06-17', '2026-06-18',
    ]);
});

test('Apply mode: adjustedRanges commit on Apply and revert on cancel', async ({ page }) => {
    const p = await open(page, 'split-apply');

    // Select a straddling range → callback splits into 2; Apply required to commit.
    await dayByDate(p, '2026-06-10').click();
    await dayByDate(p, '2026-06-20').click();
    await p.locator('.drp__button--apply').click();

    const afterApply = await p.evaluate((el: any) => el.selectedRanges.length);
    expect(afterApply).toBe(2);

    // Reopen and complete a fresh (non-straddling → single) range, then cancel
    // with Escape before Apply. Cancel must revert to the committed 2-range result.
    await inputOf(p).click();
    await expect(calendarOf(p)).toBeVisible();
    await dayByDate(p, '2026-06-25').click();
    await dayByDate(p, '2026-06-27').click(); // pending selection now exists
    await page.keyboard.press('Escape');

    // Cancel reverts to the committed 2-range result.
    const afterCancel = await p.evaluate((el: any) =>
        el.selectedRanges.map((r: any) => [
            `${r.start.getMonth() + 1}/${r.start.getDate()}`,
            `${r.end.getMonth() + 1}/${r.end.getDate()}`,
        ]));
    expect(afterCancel).toEqual([['6/10', '6/14'], ['6/16', '6/20']]);
});

test('adjustedRanges also applies when the range is TYPED into the input', async ({ page }) => {
    const p = pickerById(page, 'split-ranges');
    const inp = inputOf(p);

    // Type 06-10 → 06-20 (mask auto-inserts separators + " - "). Completing the
    // end date runs the validation gate, which splits around Jun 15.
    await inp.click();
    await inp.pressSequentially('2026061020260620');

    // Commit is async — poll until the two snapped ranges land.
    await expect
        .poll(async () => p.evaluate((el: any) =>
            el.selectedRanges
                .map((r: any) => `${r.start.getMonth() + 1}/${r.start.getDate()}-${r.end.getMonth() + 1}/${r.end.getDate()}`)
                .join('|')))
        .toBe('6/10-6/14|6/16-6/20');

    // Input reflects the snapped pieces, and the carved-out day isn't in-range.
    await expect(inp).toHaveValue('2026-06-10 - 2026-06-14, 2026-06-16 - 2026-06-20');
    await expect(dayByDate(p, '2026-06-15')).not.toHaveClass(/drp__day--in-range/);
});

test('beforeSelectCallback DateRange[] replaces the previous selection (no merge with older ranges)', async ({ page }) => {
    const p = await open(page, 'split-ranges');
    // First commit: Jun 1..3 (no hole → accepted as-is).
    await dayByDate(p, '2026-06-01').click();
    await dayByDate(p, '2026-06-03').click();
    if (!(await calendarOf(p).evaluate((c) => c.classList.contains('drp__picker--visible')))) {
        await inputOf(p).click();
    }
    // Second commit: Jun 10..20 → callback returns two ranges.
    await dayByDate(p, '2026-06-10').click();
    await dayByDate(p, '2026-06-20').click();

    const ranges = await p.evaluate((el: any) =>
        el.selectedRanges.map((r: any) => [r.start.getDate(), r.end.getDate()]));
    expect(ranges).toEqual([[10, 14], [16, 20]]);
    if (!(await calendarOf(p).evaluate((c) => c.classList.contains('drp__picker--visible')))) {
        await inputOf(p).click();
    }
    await expect(dayByDate(p, '2026-06-01')).not.toHaveClass(/drp__day--range-start/);
    await expect(dayByDate(p, '2026-06-02')).not.toHaveClass(/drp__day--in-range/);
});
