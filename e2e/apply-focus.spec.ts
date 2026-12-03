import { test, expect, pickerById, calendarOf, inputOf, loadFixture } from './fixtures';
import type { Locator, Page } from './fixtures';

/**
 * commit-mode="apply" (the time pickers' default) with the KEYBOARD only: a pick re-renders the
 * calendar, and a re-render that replaces the focused control (the footer Now / Clear buttons, a
 * clock number, the footer a compact pill's Tab is moving to) must put focus on its replacement.
 * Otherwise focus drops to the page, the keyboard user loses their place and the apply-mode leave
 * check reads the drop as leaving the field and discards the staged value (a mouse / finger user
 * was saved by the press inside the field — these tests never press). Truly leaving (Tab out)
 * still discards.
 *
 * Fixture: test/time-picker.html (the fixed clock is 2026-05-22 10:00 → Now = 10:00).
 */

const PAGE = 'time-picker';

/** Open with the keyboard only: focus the input (no pointer) + ArrowDown. */
async function openByKeyboard(page: Page, id: string): Promise<Locator> {
    const p = pickerById(page, id);
    await inputOf(p).focus();
    if (!(await calendarOf(p).evaluate((c) => c.classList.contains('drp__picker--visible')))) {
        await page.keyboard.press('ArrowDown');
    }
    await expect(calendarOf(p)).toHaveClass(/drp__picker--visible/);
    return p;
}

/** `data-*` of the focused element (through shadow roots), `''` when the focus is on the page. */
function focusedData(page: Page): Promise<string> {
    return page.evaluate(() => {
        let a = document.activeElement;
        while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
        if (!a || a === document.body) return '';
        return Array.from(a.attributes).filter((x) => x.name.startsWith('data-'))
            .map((x) => `${x.name}=${x.value}`).join(' ');
    });
}

/** Apply with the keyboard: focus the Apply button, Enter. */
async function applyByKeyboard(page: Page, p: Locator): Promise<void> {
    await p.locator('.drp__button--apply').focus();
    await page.keyboard.press('Enter');
    await expect(calendarOf(p)).not.toHaveClass(/drp__picker--visible/);
}

test.beforeEach(async ({ page }) => {
    await loadFixture(page, PAGE);
});

test('Enter on the footer Now button keeps focus on the re-rendered button and the staged time', async ({ page }) => {
    const p = await openByKeyboard(page, 'time');
    const now = p.locator('.drp__button--now');
    await now.focus();
    const original = await now.elementHandle();
    await page.keyboard.press('Enter');
    await expect.poll(() => p.evaluate((el: any) => el.selectedTime?.hour)).toBe(10);
    // The footer was re-rendered (a new button) and the focus moved onto it.
    expect(await original!.evaluate((b) => b.isConnected)).toBe(false);
    await expect.poll(() => focusedData(page)).toBe('data-action=now');
    await expect(calendarOf(p)).toHaveClass(/drp__picker--visible/);
    await applyByKeyboard(page, p);
    await expect(inputOf(p)).toHaveValue('10:00');
});

test('wheel: arrow keys stage a time, Space on Now re-stages it — still staged and applied', async ({ page }) => {
    const p = await openByKeyboard(page, 'wheel');
    await p.locator('[data-wheel-list="hours"]').focus();
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => p.evaluate((el: any) => el.selectedTime?.hour)).not.toBeNull();
    await p.locator('.drp__button--now').focus();
    await page.keyboard.press(' ');
    await expect.poll(() => p.evaluate((el: any) => el.selectedTime)).toMatchObject({ hour: 10, minute: 0 });
    await expect.poll(() => focusedData(page)).toBe('data-action=now');
    await applyByKeyboard(page, p);
    await expect(inputOf(p)).toHaveValue('10:00');
});

test('clock: Enter on an hour moves focus to the minutes face, Enter on a minute stages both', async ({ page }) => {
    const p = await openByKeyboard(page, 'clock');
    await p.locator('[data-clock-hour="2"]').focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => p.evaluate((el: any) => el.selectedTime?.hour)).toBe(2);
    // The hours face became the minutes face: the focus lands on its selected number.
    await expect.poll(() => focusedData(page)).toMatch(/^data-clock-minute=/);
    await p.locator('[data-clock-minute="15"]').focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => p.evaluate((el: any) => el.selectedTime)).toMatchObject({ hour: 2, minute: 15 });
    await expect.poll(() => focusedData(page)).toBe('data-clock-minute=15');
    await applyByKeyboard(page, p);
    await expect(inputOf(p)).toHaveValue('02:15');
});

test('compact: Tab out of the last pill lands on the re-rendered footer, the typed time stays staged', async ({ page }) => {
    const p = await openByKeyboard(page, 'compact');
    await p.locator('[data-compact-field="hours"]').focus(); // focusin → edit mode
    await page.keyboard.type('07');                          // auto-advances to the minutes pill
    await page.keyboard.press('ArrowUp');                    // edit the minutes without completing them
    await page.keyboard.press('Tab');                        // commit on blur; the footer is re-rendered
    await expect.poll(() => p.evaluate((el: any) => el.selectedTime?.hour)).toBe(7);
    await expect.poll(() => focusedData(page)).toMatch(/^data-action=/);
    await applyByKeyboard(page, p);
    await expect(inputOf(p)).toHaveValue(/^07:/);
});

test('truly leaving with the keyboard (Tab out of the field) still discards the staged time', async ({ page }) => {
    const p = await openByKeyboard(page, 'time');
    await p.locator('.drp__button--now').focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => p.evaluate((el: any) => el.selectedTime?.hour)).toBe(10);
    await p.locator('.drp__button--apply').focus();
    await page.keyboard.press('Tab'); // out of the field (the next picker's input)
    await expect.poll(() => p.evaluate((el: any) => el.selectedTime)).toBeNull();
    await expect(inputOf(p)).toHaveValue('');
});

test('compact: completing the last pill keeps focus on it and the typed time staged', async ({ page }) => {
    const p = await openByKeyboard(page, 'compact');
    const minutes = p.locator('[data-compact-field="minutes"]');
    await p.locator('[data-compact-field="hours"]').focus();
    await page.keyboard.type('07');
    await page.keyboard.type('42'); // the last pill → commits on completion
    await expect.poll(() => p.evaluate((el: any) => el.selectedTime)).toMatchObject({ hour: 7, minute: 42 });
    await expect.poll(() => focusedData(page)).toBe('data-compact-field=minutes');
    await expect(minutes).not.toHaveAttribute('contenteditable', 'true');
    // A digit on the focused (no longer editing) pill edits it again.
    await page.keyboard.type('15');
    await expect.poll(() => p.evaluate((el: any) => el.selectedTime?.minute)).toBe(15);
    await applyByKeyboard(page, p);
    await expect(inputOf(p)).toHaveValue('07:15');
});

test('compact: Enter / Escape in a pill keep focus on it — the staged time survives', async ({ page }) => {
    const p = await openByKeyboard(page, 'compact');
    await p.locator('[data-compact-field="hours"]').focus();
    await page.keyboard.type('07');  // hours staged, now editing the minutes
    await page.keyboard.type('4');
    await page.keyboard.press('Enter');
    await expect.poll(() => p.evaluate((el: any) => el.selectedTime)).toMatchObject({ hour: 7, minute: 4 });
    await expect.poll(() => focusedData(page)).toBe('data-compact-field=minutes');
    await page.keyboard.press('Enter'); // edit again
    await page.keyboard.type('3');
    await page.keyboard.press('Escape'); // reverts this edit only, the calendar stays open
    await expect(calendarOf(p)).toHaveClass(/drp__picker--visible/);
    await expect.poll(() => focusedData(page)).toBe('data-compact-field=minutes');
    expect(await p.evaluate((el: any) => el.selectedTime)).toMatchObject({ hour: 7, minute: 4 });
    await applyByKeyboard(page, p);
    await expect(inputOf(p)).toHaveValue('07:04');
});
