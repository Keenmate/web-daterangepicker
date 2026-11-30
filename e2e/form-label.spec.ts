import { test, expect, Page, calendarOf, loadFixture } from './fixtures';

/**
 * Labels reach the inner input (core SPEC §6.6 "Labels", core rc29). The host is form-associated, so a
 * `<label for>` / wrapping `<label>` targets the HOST — core forwards that click to the validity anchor
 * (the visible `.drp__input`) and names it after the host (aria-labelledby > aria-label > labels).
 * With the default `calendar-open-trigger="focus"` the label click therefore also opens the calendar —
 * the same as tabbing into the input.
 *
 * Fixture: test/form-association.html (the "labels" block)
 */

const PAGE = 'form-association';

/** id of the deep active element's host chain end: `<host id> > <tag.class>` of the focused node. */
function deepFocus(page: Page) {
    return page.evaluate(() => {
        let el: Element | null = document.activeElement;
        let hostId = '';
        while (el?.shadowRoot?.activeElement) { hostId = el.id; el = el.shadowRoot.activeElement; }
        return { hostId, className: (el as HTMLElement | null)?.className ?? '' };
    });
}

test.describe('labels', () => {
    test.beforeEach(async ({ page }) => { await loadFixture(page, PAGE); });

    test('<label for> click focuses the inner input (and opens the calendar: trigger = focus)', async ({ page }) => {
        await page.locator('#label-for').click();
        await expect.poll(() => deepFocus(page)).toEqual({ hostId: 'picker-label-for', className: 'drp__input' });
        await expect(calendarOf(page.locator('#picker-label-for'))).toBeVisible();
    });

    test('wrapping <label> click (on its text) focuses the inner input', async ({ page }) => {
        await page.locator('#label-wrap').click({ position: { x: 5, y: 5 } });
        await expect.poll(() => deepFocus(page)).toEqual({ hostId: 'picker-label-wrap', className: 'drp__input' });
    });

    test('the inner input is named by the label / host aria-label', async ({ page }) => {
        await expect(page.locator('#picker-label-for').getByRole('textbox', { name: 'Check-in date', exact: true })).toBeVisible();
        await expect(page.locator('#picker-label-wrap').getByRole('textbox', { name: 'Check-out date', exact: true })).toBeVisible();
        await expect(page.locator('#picker-aria').getByRole('textbox', { name: 'Arrival day', exact: true })).toBeVisible();
    });

    test('a label changed later renames the input; unlabelled keeps its own (placeholder) name', async ({ page }) => {
        const plain = page.locator('#picker-unlabelled .drp__input');
        await expect(plain).not.toHaveAttribute('aria-label');
        await page.locator('#label-for').evaluate((l) => { l.textContent = 'Arrival'; });
        await page.locator('#label-for').click(); // anchor focus re-reads the name
        await expect(page.locator('#picker-label-for').getByRole('textbox', { name: 'Arrival', exact: true })).toBeVisible();
        // Host aria-label removed → the component's own (none) comes back.
        await page.locator('#picker-aria').evaluate((el) => el.removeAttribute('aria-label'));
        await page.locator('#picker-aria .drp__input').focus();
        await expect(page.locator('#picker-aria .drp__input')).not.toHaveAttribute('aria-label');
    });

    test('a disabled host: label click does not focus', async ({ page }) => {
        await page.locator('#label-disabled').click();
        const focus = await deepFocus(page);
        expect(focus.hostId).not.toBe('picker-label-disabled');
        await expect(calendarOf(page.locator('#picker-label-disabled'))).toBeHidden();
    });
});
