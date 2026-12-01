import { test, expect, Page, Locator, pickerById, calendarOf, inputOf, loadFixture, expectUnchanged } from './fixtures';

/**
 * `open-trigger` modes and outside-click / re-open behavior.
 *
 * Fixture: test/triggers.html — three pickers (focus default, typing, manual)
 * and an "outside" div for outside-click tests.
 */

const PAGE = 'triggers';

test.beforeEach(async ({ page }) => {
    await loadFixture(page, PAGE);
});

// =============================================================================
// focus trigger (default)
// =============================================================================

test('focus trigger: clicking the input opens the calendar', async ({ page }) => {
    const p = pickerById(page, 'focus');

    await inputOf(p).click();
    await expect(calendarOf(p)).toBeVisible();
});

test('focus trigger: re-clicking the input after outside-click closes it reopens it', async ({ page }) => {
    const p = pickerById(page, 'focus');

    await inputOf(p).click();
    await expect(calendarOf(p)).toBeVisible();

    // Close via outside click.
    await page.locator('#outside').click();
    await expect(calendarOf(p)).toBeHidden();

    // Re-click the (still-focused) input; the pointerdown/click listener must
    // reopen even though the focus event won't fire.
    await inputOf(p).click();
    await expect(calendarOf(p)).toBeVisible();
});

// =============================================================================
// typing trigger
// =============================================================================

test('typing trigger: clicking the input does NOT open the calendar', async ({ page }) => {
    const p = pickerById(page, 'typing');

    await inputOf(p).click();
    // Any focus / pointer listener that misfired would open it within a frame or two.
    expect(await expectUnchanged(() => calendarOf(p).isVisible())).toBe(false);
});

test('typing trigger: pressing a key opens the calendar', async ({ page }) => {
    const p = pickerById(page, 'typing');

    await inputOf(p).click();
    await expect(calendarOf(p)).toBeHidden();

    await inputOf(p).press('2');
    await expect(calendarOf(p)).toBeVisible();
});

// =============================================================================
// manual trigger
// =============================================================================

test('manual trigger: input click + keypress do not open the calendar', async ({ page }) => {
    const p = pickerById(page, 'manual');

    await inputOf(p).click();
    await inputOf(p).press('2');
    expect(await expectUnchanged(() => calendarOf(p).isVisible())).toBe(false);
});

test('manual trigger: focusing the input does not open the calendar', async ({ page }) => {
    const p = pickerById(page, 'manual');
    await inputOf(p).focus();
    await expect(inputOf(p)).toBeFocused();
    expect(await expectUnchanged(() => calendarOf(p).isVisible())).toBe(false);
});

test('manual trigger: setting picker.isOpen = true opens the calendar', async ({ page }) => {
    const p = pickerById(page, 'manual');

    await p.evaluate((el: any) => { el.isOpen = true; });
    await expect(calendarOf(p)).toBeVisible();

    await p.evaluate((el: any) => { el.isOpen = false; });
    await expect(calendarOf(p)).toBeHidden();
});

// =============================================================================
// label click (core rc29 focuses the input): only `focus` opens — see form-label.spec.ts
// =============================================================================

for (const id of ['typing', 'manual']) {
    test(`${id} trigger: a <label> click focuses the input but does not open the calendar`, async ({ page }) => {
        const p = pickerById(page, id);
        await page.locator(`#label-${id}`).click();
        await expect(inputOf(p)).toBeFocused();
        expect(await expectUnchanged(() => calendarOf(p).isVisible())).toBe(false);
    });
}

// =============================================================================
// ArrowDown / Alt+ArrowDown opens a closed calendar (WAI-ARIA combobox) — every trigger, manual too
// =============================================================================

test('focus trigger: ArrowDown re-opens the calendar closed by Escape; the input keeps focus', async ({ page }) => {
    const p = pickerById(page, 'focus');
    await inputOf(p).click();
    await expect(calendarOf(p)).toBeVisible();
    await inputOf(p).press('Escape');
    await expect(calendarOf(p)).toBeHidden();

    await inputOf(p).press('ArrowDown');
    await expect(calendarOf(p)).toBeVisible();
    await expect(inputOf(p)).toBeFocused();
});

for (const key of ['ArrowDown', 'Alt+ArrowDown']) {
    test(`typing trigger: ${key} opens the closed calendar`, async ({ page }) => {
        const p = pickerById(page, 'typing');
        await inputOf(p).click();
        await expect(calendarOf(p)).toBeHidden();

        await inputOf(p).press(key);
        await expect(calendarOf(p)).toBeVisible();
        await expect(inputOf(p)).toBeFocused();
    });
}

test('typing trigger: with the calendar open, ArrowDown keeps navigating (does not close it)', async ({ page }) => {
    const p = pickerById(page, 'typing');
    await inputOf(p).click();
    await inputOf(p).press('ArrowDown');
    await expect(calendarOf(p)).toBeVisible();
    await inputOf(p).press('ArrowDown');
    await expect(calendarOf(p)).toBeVisible();
    await expect(calendarOf(p).locator('.drp__day--focused')).toHaveCount(1);
});

test('readonly (typing trigger): ArrowDown does NOT open the calendar (readonly locks `open`)', async ({ page }) => {
    const p = pickerById(page, 'typing-readonly');
    await inputOf(p).click();
    await inputOf(p).press('ArrowDown');
    expect(await expectUnchanged(() => calendarOf(p).isVisible())).toBe(false);
});

const focusedDate = (p: Locator) => calendarOf(p).locator('.drp__day--focused').getAttribute('data-date');

test('ArrowDown open highlights the selected day; the next arrows move it, Enter picks; focus stays in the input', async ({ page }) => {
    const p = pickerById(page, 'typing-value');
    await inputOf(p).click();
    await inputOf(p).press('ArrowDown');
    await expect(calendarOf(p)).toBeVisible();
    await expect(calendarOf(p).locator('.drp__day--focused')).toHaveCount(1);
    expect(await focusedDate(p)).toBe('2026-06-15');
    await expect(inputOf(p)).toBeFocused();

    await inputOf(p).press('ArrowDown');
    expect(await focusedDate(p)).toBe('2026-06-22');
    await inputOf(p).press('ArrowRight');
    expect(await focusedDate(p)).toBe('2026-06-23');
    await inputOf(p).press('Enter');
    await expect(inputOf(p)).toHaveValue(/23/);
});

test('ArrowDown open in a range highlights the range end', async ({ page }) => {
    const p = pickerById(page, 'typing-range');
    await inputOf(p).click();
    await inputOf(p).press('ArrowDown');
    await expect(calendarOf(p)).toBeVisible();
    expect(await focusedDate(p)).toBe('2026-06-24');
});

test('ArrowDown open with nothing selected highlights today, else the first enabled day of the shown month', async ({ page }) => {
    const p = pickerById(page, 'typing'); // initial-date 2026-06-15, no value
    await inputOf(p).click();
    await inputOf(p).press('ArrowDown');
    await expect(calendarOf(p)).toBeVisible();
    const now = new Date();
    const isJune2026 = now.getFullYear() === 2026 && now.getMonth() === 5;
    expect(await focusedDate(p)).toBe(isJune2026 ? `2026-06-${String(now.getDate()).padStart(2, '0')}` : '2026-06-01');
});

test('Escape closes the calendar opened by ArrowDown', async ({ page }) => {
    const p = pickerById(page, 'typing-value');
    await inputOf(p).click();
    await inputOf(p).press('ArrowDown');
    await expect(calendarOf(p)).toBeVisible();
    await inputOf(p).press('Escape');
    await expect(calendarOf(p)).toBeHidden();
});

for (const key of ['ArrowDown', 'Alt+ArrowDown']) {
    test(`manual trigger: ${key} opens the calendar (a deliberate act, like open()); click did not`, async ({ page }) => {
        const p = pickerById(page, 'manual');
        await inputOf(p).click();
        expect(await expectUnchanged(() => calendarOf(p).isVisible())).toBe(false);
        await inputOf(p).press(key);
        await expect(calendarOf(p)).toBeVisible();
        await expect(inputOf(p)).toBeFocused();
    });
}

test('openTrigger property reads the attribute value', async ({ page }) => {
    expect(await pickerById(page, 'typing').evaluate((el: any) => el.openTrigger)).toBe('typing');
    expect(await pickerById(page, 'focus').evaluate((el: any) => el.openTrigger)).toBe('focus');
});

// =============================================================================
// outside-click close
// =============================================================================

test('clicking outside the calendar closes it (floating mode)', async ({ page }) => {
    const p = pickerById(page, 'focus');

    await inputOf(p).click();
    await expect(calendarOf(p)).toBeVisible();

    await page.locator('#outside').click();
    await expect(calendarOf(p)).toBeHidden();
});

// =============================================================================
// The input's calendar icon follows open-trigger (like web-multiselect's chevron)
// =============================================================================

const calIcon = (p: Locator) => p.locator('.drp__input-calendar');
const iconState = (p: Locator) => calIcon(p).evaluate((e: Element) => {
    const cs = getComputedStyle(e);
    return { display: cs.display, pointerEvents: cs.pointerEvents, tabIndex: (e as HTMLElement).tabIndex,
        focusables: e.querySelectorAll('button, a, input, [tabindex]').length };
});

test('calendar icon, focus trigger: shown, decorative (pointer-events none); a click on it opens via the field', async ({ page }) => {
    const p = pickerById(page, 'focus');
    const s = await iconState(p);
    expect(s.display).not.toBe('none');
    expect(s.pointerEvents).toBe('none');
    await calIcon(p).click({ force: true });
    await expect(calendarOf(p)).toBeVisible();
});

test('calendar icon, typing trigger: clickable, a click on it opens the calendar (a press on the input does not); no tab stop', async ({ page }) => {
    const p = pickerById(page, 'typing');
    const s = await iconState(p);
    expect(s.display).not.toBe('none');
    expect(s.pointerEvents).toBe('auto');
    expect(s.tabIndex).toBe(-1);
    expect(s.focusables).toBe(0);
    await inputOf(p).click();
    expect(await expectUnchanged(() => calendarOf(p).isVisible())).toBe(false);
    await calIcon(p).click();
    await expect(calendarOf(p)).toBeVisible();
    await expect(inputOf(p)).toBeFocused();
    // Tab from the input leaves the picker — the icon adds no stop.
    await page.keyboard.press('Escape');
    await expect(calendarOf(p)).toBeHidden();
    await inputOf(p).focus();
    await page.keyboard.press('Tab');
    expect(await calIcon(p).evaluate((e: Element) => e.getRootNode() instanceof ShadowRoot
        && (e.getRootNode() as ShadowRoot).activeElement === e)).toBe(false);
});

test('calendar icon, typing trigger + readonly: a click on the icon does not open (open() gates kept)', async ({ page }) => {
    const p = pickerById(page, 'typing-readonly');
    await calIcon(p).click();
    expect(await expectUnchanged(() => calendarOf(p).isVisible())).toBe(false);
});

test('calendar icon, manual trigger: hidden; switching open-trigger at runtime shows / hides it', async ({ page }) => {
    const p = pickerById(page, 'manual');
    await expect(calIcon(p)).toBeHidden();
    await p.evaluate((el: any) => { el.openTrigger = 'typing'; return el.whenSettled(); });
    await expect(calIcon(p)).toBeVisible();
    expect((await iconState(p)).pointerEvents).toBe('auto');
    await p.evaluate((el: any) => { el.openTrigger = 'focus'; return el.whenSettled(); });
    expect((await iconState(p)).pointerEvents).toBe('none');
    await p.evaluate((el: any) => { el.openTrigger = 'manual'; return el.whenSettled(); });
    await expect(calIcon(p)).toBeHidden();
});
