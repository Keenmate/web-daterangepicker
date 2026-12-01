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
