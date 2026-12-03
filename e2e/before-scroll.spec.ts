import { test, expect, pickerById, calendarOf, open, loadFixture, attachCallRecorder, getRecordedCalls, callMethod, expectUnchanged, type Locator, type Page } from './fixtures';

/**
 * beforeScrollCallback (rulebook D-CA-5 / C-CA-6): every scroll the picker does on its
 * own — a keyboard move bringing the focused day into view, a time roll centring its
 * value on open — runs the callback first: `false` skips it, an options object
 * replaces the defaults.
 *
 * Fixture: test/before-scroll.html (clock pinned to 2026-05-22 10:00:00).
 */

const PAGE = 'before-scroll';
const CALLBACK = 'beforeScrollCallback';

test.beforeEach(async ({ page }) => {
    await loadFixture(page, PAGE);
});

/** The recorded callback contexts: each call's first argument, as the recorder's mapArgs projected it. */
async function getScrollContexts<TContext = any>(page: Page): Promise<TContext[]> {
    return (await getRecordedCalls<[TContext]>(page, CALLBACK)).map((call) => call.args[0]);
}

/** How far the row for `value` sits from the wheel column's centre line (px). */
function getWheelRowOffset(column: Locator, value: string): Promise<number> {
    return column.evaluate((col, rowValue) => {
        const item = col.querySelector(`[data-wheel-value="${rowValue}"]`)!;
        const c = col.getBoundingClientRect(), r = item.getBoundingClientRect();
        return (r.top + r.height / 2) - (c.top + c.height / 2);
    }, value);
}

/** Activate the inline calendar's keyboard handling, then walk the focus down 5 weeks. */
async function walkDown(page: import('@playwright/test').Page): Promise<void> {
    const p = pickerById(page, 'days');
    await p.locator('.drp__weekday').first().click();
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowDown');
    await expect(p.locator('.drp__day--focused')).toHaveCount(1);
}

test('a keyboard move reveals the focused day through the callback (ctx: day, date, keyboard, container, options)', async ({ page }) => {
    const p = pickerById(page, 'days');
    await attachCallRecorder(p, CALLBACK, {
        mapArgs: (ctx: any) => [{
            target: ctx.target, source: ctx.source, date: ctx.date ? ctx.date.getDate() : null,
            isItemDay: ctx.item.classList.contains('drp__day'), containerId: ctx.container?.id ?? null,
            options: ctx.options, hasController: !!ctx.controller, isElement: ctx.element === document.getElementById('days'),
        }],
    });
    await callMethod(p, 'whenSettled');
    await walkDown(page);
    const scrolls = await getScrollContexts(page);
    expect(scrolls.length).toBeGreaterThan(0);
    const last = scrolls[scrolls.length - 1];
    expect(last).toMatchObject({
        target: 'day', source: 'keyboard', isItemDay: true, containerId: 'box',
        hasController: true, isElement: true,
    });
    expect(last.options.block).toBe('nearest');
    expect(typeof last.date).toBe('number');
    // The focused day sits below the 150px box: it was scrolled into view.
    expect(await page.locator('#box').evaluate((b) => b.scrollTop)).toBeGreaterThan(0);
});

test('returning false skips the day reveal (the box does not scroll)', async ({ page }) => {
    const p = pickerById(page, 'days');
    await p.evaluate((el: any) => { el.beforeScrollCallback = () => false; return el.whenSettled(); });
    await walkDown(page);
    expect(await page.locator('#box').evaluate((b) => b.scrollTop)).toBe(0);
});

test('returned options replace the defaults (block: start puts the focused day at the top)', async ({ page }) => {
    const p = pickerById(page, 'days');
    await p.evaluate((el: any) => { el.beforeScrollCallback = () => ({ block: 'start', behavior: 'instant' }); return el.whenSettled(); });
    await walkDown(page);
    const delta = await page.evaluate(() => {
        const box = document.getElementById('box')!;
        const day = (document.getElementById('days') as any).shadowRoot.querySelector('.drp__day--focused');
        return day.getBoundingClientRect().top - box.getBoundingClientRect().top;
    });
    expect(Math.abs(delta)).toBeLessThan(2);
});

test('opening a time picker centres each roll through the callback (source open, timeField, timeValue)', async ({ page }) => {
    const p = pickerById(page, 'time');
    await attachCallRecorder(p, CALLBACK, {
        mapArgs: (ctx: any) => [{ target: ctx.target, source: ctx.source, field: ctx.timeField, value: ctx.timeValue, block: ctx.options.block, containerIsRoll: ctx.container?.dataset?.timeList ?? null }],
    });
    await callMethod(p, 'whenSettled');
    await open(page, 'time');
    await expect.poll(async () => (await getScrollContexts(page)).length).toBeGreaterThanOrEqual(2);
    const scrolls = await getScrollContexts(page);
    expect(scrolls).toContainEqual({ target: 'time', source: 'open', field: 'hours', value: 10, block: 'center', containerIsRoll: 'hours' });
    expect(scrolls).toContainEqual({ target: 'time', source: 'open', field: 'minutes', value: 0, block: 'center', containerIsRoll: 'minutes' });
    expect(await p.locator('[data-time-list="hours"]').evaluate((l) => l.scrollTop)).toBeGreaterThan(0);
});

test('returning false leaves the time rolls where they are', async ({ page }) => {
    const p = pickerById(page, 'time');
    await p.evaluate((el: any) => { el.beforeScrollCallback = () => false; return el.whenSettled(); });
    await open(page, 'time');
    await expect(calendarOf(p)).toBeVisible();
    expect(await expectUnchanged(() => p.locator('[data-time-list="hours"]').evaluate((l) => l.scrollTop))).toBe(0);
});

/** Real focus in the day grid (core roving focus): focus the tab stop, then arrow down 4 weeks. */
async function walkDownInGrid(page: import('@playwright/test').Page): Promise<void> {
    const p = pickerById(page, 'days');
    await p.evaluate((el: any) => {
        const box = document.getElementById('box')!;
        el.shadowRoot.querySelector('.drp__days .drp__day[tabindex="0"]').focus({ preventScroll: true });
        box.scrollTop = 0;
    });
    for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowDown');
    await expect(p.locator('.drp__day:focus')).toHaveCount(1);
}

test('grid focus (roving): an arrow move reveals the day inside the box', async ({ page }) => {
    await walkDownInGrid(page);
    await expect.poll(() => page.locator('#box').evaluate((b) => b.scrollTop)).toBeGreaterThan(0);
});

test('grid focus (roving): beforeScrollCallback returning false stops the scroll on arrow moves', async ({ page }) => {
    const p = pickerById(page, 'days');
    await attachCallRecorder(p, CALLBACK, { returnValue: false, mapArgs: (ctx: any) => [ctx.target] });
    await callMethod(p, 'whenSettled');
    await walkDownInGrid(page);
    await expect.poll(async () => (await getScrollContexts<string>(page)).filter((target) => target === 'day').length).toBeGreaterThan(0);
    expect(await expectUnchanged(() => page.locator('#box').evaluate((b) => b.scrollTop))).toBe(0);
});

test('opening a wheel time picker centres each column through the callback (source open, timeField, timeValue)', async ({ page }) => {
    const p = pickerById(page, 'wheel');
    await attachCallRecorder(p, CALLBACK, {
        mapArgs: (ctx: any) => [{ target: ctx.target, source: ctx.source, field: ctx.timeField, value: ctx.timeValue, block: ctx.options.block, behavior: ctx.options.behavior, column: ctx.container?.dataset?.wheelList ?? null }],
    });
    await callMethod(p, 'whenSettled');
    await open(page, 'wheel');
    await expect.poll(async () => (await getScrollContexts(page)).length).toBeGreaterThanOrEqual(2);
    const scrolls = await getScrollContexts(page);
    expect(scrolls).toContainEqual({ target: 'time', source: 'open', field: 'hours', value: 10, block: 'center', behavior: 'instant', column: 'hours' });
    expect(scrolls).toContainEqual({ target: 'time', source: 'open', field: 'minutes', value: 0, block: 'center', behavior: 'instant', column: 'minutes' });
    // The value sits in the centre band: its row is centred in the column.
    await expect.poll(async () => Math.abs(await getWheelRowOffset(p.locator('[data-wheel-list="hours"]'), '10'))).toBeLessThan(2);
});

test('clicking a wheel row centres it through the callback (source select, the --drp-scroll-behavior token)', async ({ page }) => {
    const p = pickerById(page, 'wheel');
    // The recorder first: assigning the callback is an option change, which re-renders an open wheel
    // and re-centres it — a click during that lands on whichever row the centring moved under it.
    await attachCallRecorder(p, CALLBACK, {
        mapArgs: (ctx: any) => [{ source: ctx.source, field: ctx.timeField, value: ctx.timeValue, behavior: ctx.options.behavior, column: ctx.container?.dataset?.wheelList ?? null }],
    });
    await callMethod(p, 'whenSettled');
    await open(page, 'wheel');
    // Opening centres the current hour (10 at the pinned clock): click only once it has.
    await expect.poll(async () => Math.abs(await getWheelRowOffset(p.locator('[data-wheel-list="hours"]'), '10'))).toBeLessThan(2);
    await p.locator('[data-wheel-list="hours"] [data-wheel-value="12"]').click();
    await expect.poll(() => getScrollContexts(page)).toContainEqual(
        { source: 'select', field: 'hours', value: 12, behavior: 'smooth', column: 'hours' });
    // The tapped row commits once the column settles, and stays centred through that commit's re-render
    // (opening must not commit the untouched minutes column, whose re-render would re-centre hours on 10).
    await expect.poll(() => p.evaluate((el: any) => el.selectedTime?.hour ?? null)).toBe(12);
    await expect.poll(async () => Math.abs(await getWheelRowOffset(p.locator('[data-wheel-list="hours"]'), '12'))).toBeLessThan(2);
});

test('returning false on a wheel row click leaves the column where it is', async ({ page }) => {
    const p = pickerById(page, 'wheel');
    await open(page, 'wheel');
    const col = p.locator('[data-wheel-list="hours"]');
    // Opening centres the current hour (10 at the pinned clock): wait until it has.
    await expect.poll(async () => Math.abs(await getWheelRowOffset(col, '10'))).toBeLessThan(2);
    // The wheel centres on the current hour: click a row next to it that is already fully in view, so click()'s
    // own scroll-into-view moves nothing (scrolling the wheel would pick a value).
    const value = await col.evaluate((c) => {
        const box = c.getBoundingClientRect(), mid = (box.top + box.bottom) / 2;
        const rows = Array.from(c.querySelectorAll<HTMLElement>('[data-wheel-value]')).filter((r) => {
            const b = r.getBoundingClientRect();
            return b.top >= box.top && b.bottom <= box.bottom && !(b.top <= mid && b.bottom >= mid);
        });
        return rows[0]!.dataset.wheelValue!;
    });
    const before = await col.evaluate((c) => c.scrollTop);
    await p.evaluate((el: any) => { el.beforeScrollCallback = () => false; return el.whenSettled(); });
    await p.locator(`[data-wheel-list="hours"] [data-wheel-value="${value}"]`).click();
    expect(await expectUnchanged(() => col.evaluate((c) => c.scrollTop))).toBe(before);
});
