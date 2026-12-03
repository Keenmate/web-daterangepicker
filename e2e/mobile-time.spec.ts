import { test, expect, devices, pickerById, calendarOf, inputOf, dayByDate, loadFixture } from './fixtures';
import type { Locator, Page } from './fixtures';

/**
 * Time selection inside the phone full-screen sheet. On a phone,
 * `presentation="auto"` resolves to `fullscreen`; the time UIs must still
 * commit through Apply and close the sheet.
 *
 * Device emulation must be top-level (Playwright forbids test.use in describe).
 * Fixture: test/mobile-time-e2e.html.
 */
// Device preset WITHOUT its `defaultBrowserType: 'webkit'` — the project decides the browser
// (otherwise this file launches WebKit even under --project=chromium).
const { defaultBrowserType: _ignored, ...PHONE } = devices['iPhone 13'];
test.use({ ...PHONE });

// Firefox has no `isMobile` emulation (Playwright refuses the option there).
test.skip(({ browserName }) => browserName === 'firefox', 'isMobile emulation is not supported in Firefox');

const PAGE = 'mobile-time-e2e';

/** Open via the API (tap emulation is unreliable — see presentation-phone.spec.ts). */
async function openSheet(page: Page, id: string): Promise<Locator> {
    const p = pickerById(page, id);
    await p.evaluate((el: any) => el.open());
    await expect(calendarOf(p)).toHaveClass(/drp__picker--fullscreen/);
    await expect(calendarOf(p)).toHaveClass(/drp__picker--visible/);
    return p;
}

async function apply(p: Locator): Promise<void> {
    await p.locator('.drp__button--apply').click();
    await expect(calendarOf(p)).not.toHaveClass(/drp__picker--visible/);
}

test.beforeEach(async ({ page }) => {
    await loadFixture(page, PAGE);
});

test('time: picking hour + minute in the sheet and Apply commits and closes', async ({ page }) => {
    const p = await openSheet(page, 'time');
    await expect(p.locator('.drp__time-picker')).toBeVisible();
    await p.locator('[data-time-list="hours"] [data-hour="14"]').click();
    await p.locator('[data-time-list="minutes"] [data-minute="35"]').click();
    await apply(p);
    await expect(inputOf(p)).toHaveValue('14:35');
    expect(await p.evaluate((el: any) => el.selectedTime)).toMatchObject({ hour: 14, minute: 35 });
});

test('datetime: day + time in the sheet and Apply commits both', async ({ page }) => {
    const p = await openSheet(page, 'datetime');
    await dayByDate(p, '2026-06-18').click();
    await p.locator('[data-time-list="hours"] [data-hour="8"]').click();
    await p.locator('[data-time-list="minutes"] [data-minute="15"]').click();
    await apply(p);
    await expect(inputOf(p)).toHaveValue('2026-06-18 08:15');
});

test('wheel: a row tapped in the sheet commits on Apply', async ({ page }) => {
    const p = await openSheet(page, 'wheel');
    const hours = p.locator('[data-wheel-list="hours"]');
    // Opening centres the focus row a frame later; a settling wheel commits the row at its centre,
    // so tap only once it has settled. And tap like a finger: Playwright's click() would scroll the
    // row into view first, and the wheel would commit whichever row that scroll left centred.
    // A finger's tap is pointerdown → pointerup → click: the press inside the sheet is what tells the
    // apply-mode leave check that the focus dropped by the commit's re-render (the sheet's initial
    // focus, the footer Now button, is replaced) is not the user leaving — a bare click() is not a tap.
    await expect.poll(() => hours.evaluate((col) => {
        const row = col.querySelector('[data-wheel-focus="true"]')!;
        const c = col.getBoundingClientRect(), r = row.getBoundingClientRect();
        return Math.abs((r.top + r.height / 2) - (c.top + c.height / 2));
    })).toBeLessThan(2);
    await hours.locator('[data-wheel-value="11"]').evaluate((row: HTMLElement) => {
        const init = { bubbles: true, composed: true, pointerType: 'touch', isPrimary: true };
        row.dispatchEvent(new PointerEvent('pointerdown', init));
        row.dispatchEvent(new PointerEvent('pointerup', init));
        row.click();
    });
    await expect.poll(() => p.evaluate((el: any) => el.selectedTime?.hour)).toBe(11);
    await apply(p);
    await expect(inputOf(p)).toHaveValue(/^11:/);
});

test('closing the sheet with ✕ (no Apply) discards the staged time', async ({ page }) => {
    const p = await openSheet(page, 'time');
    await p.locator('[data-time-list="hours"] [data-hour="14"]').click();
    await p.locator('.drp__fullscreen-close').click();
    await expect(calendarOf(p)).not.toHaveClass(/drp__picker--visible/);
    await expect(inputOf(p)).toHaveValue('');
});

test('keyboard: Enter on the sheet\'s initial focus (Now) keeps focus on the re-rendered button and the staged time', async ({ page }) => {
    // The commit's re-render replaces the footer: without putting focus on the new button, it
    // dropped to the page and the apply-mode leave check discarded the pick (no press inside
    // the sheet to say otherwise — a keyboard never presses). See apply-focus.spec.ts.
    const p = await openSheet(page, 'time');
    const focusedAction = () => page.evaluate(() => {
        let a = document.activeElement;
        while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
        return a?.getAttribute('data-action') ?? null;
    });
    await expect.poll(focusedAction).toBe('now');
    await page.keyboard.press('Enter');
    await expect.poll(() => p.evaluate((el: any) => el.selectedTime?.hour)).toBe(10);
    await expect.poll(focusedAction).toBe('now');
    await expect(calendarOf(p)).toHaveClass(/drp__picker--visible/);
    await p.locator('.drp__button--apply').focus();
    await page.keyboard.press('Enter');
    await expect(calendarOf(p)).not.toHaveClass(/drp__picker--visible/);
    await expect(inputOf(p)).toHaveValue('10:00');
});
