import {
    test, expect, Page, Locator, pickerById, calendarOf, dayByDate, inputOf, loadFixture,
    attachEventRecorder, attachCallRecorder, getRecordedEvents, getRecordedTimeline,
} from './fixtures';

/**
 * Public events (`change`, `action`) and the programmatic property API
 * (`value`, `disabled`, `isOpen`, `updateOptions`). The spec attaches the devkit's
 * event / call recorders to a picker and reads what they recorded.
 *
 * Fixture: test/events-api.html
 */

const PAGE = 'events-api';

/** The details of the `name` events the recorder on `picker` recorded. */
async function getCaptured(picker: Locator, name: string): Promise<any[]> {
    const id = await picker.getAttribute('id');
    return (await getRecordedEvents(picker.page(), { name, currentTarget: `#${id}` })).map((event) => event.detail);
}

test.beforeEach(async ({ page }) => {
    await loadFixture(page, PAGE);
});

// =============================================================================
// change event
// =============================================================================

test('change event fires when a day is selected and detail includes formattedValue + date', async ({ page }) => {
    const p = pickerById(page, 'basic');

    await attachEventRecorder(p, ['change']);
    await inputOf(p).click();
    await dayByDate(p, '2026-06-15').click();

    const events = await getCaptured(p, 'change');
    expect(events.length).toBe(1);
    expect(events[0].formattedValue).toBe('2026-06-15');
    // detail.date is a Date object — Playwright deserializes it to an ISO string.
    expect(events[0].date).toBeTruthy();
});

test('change event does NOT fire when the calendar opens (only on selection)', async ({ page }) => {
    const p = pickerById(page, 'basic');

    await attachEventRecorder(p, ['change']);
    await inputOf(p).click(); // opens
    await expect(calendarOf(p)).toBeVisible();

    const events = await getCaptured(p, 'change');
    expect(events.length).toBe(0);
});

test('no separate select event fires — change is the only commit event', async ({ page }) => {
    const p = pickerById(page, 'basic');
    await attachEventRecorder(p, ['select']);
    await inputOf(p).click();
    await dayByDate(p, '2026-06-15').click();
    expect((await getCaptured(p, 'select')).length).toBe(0);
});

// =============================================================================
// open / close events
// =============================================================================

test('open / close events (and onOpen / onClose twins) fire once per transition', async ({ page }) => {
    const p = pickerById(page, 'basic');
    await attachEventRecorder(p, ['open', 'close'], { mapDetail: (d: any, e: Event) => (e.type === 'open' ? typeof d.controller?.close : null) });
    await attachCallRecorder(p, 'onOpen', { mapArgs: () => [] });
    await attachCallRecorder(p, 'onClose', { mapArgs: () => [] });
    await inputOf(p).click();
    await expect(calendarOf(p)).toBeVisible();
    await p.evaluate((el: any) => el.open()); // already open → no second event
    await page.keyboard.press('Escape');
    await expect(calendarOf(p)).toBeHidden();
    await p.evaluate((el: any) => el.close()); // already closed → nothing
    const steps = (await getRecordedTimeline(page)).map((entry) =>
        entry.kind === 'call' ? entry.name : entry.detail === null ? entry.name : `${entry.name}:${entry.detail}`);
    expect(steps).toEqual(['onOpen', 'open:function', 'onClose', 'close']);
});

// =============================================================================
// action event
// =============================================================================

test('action event fires once when a custom action button is clicked', async ({ page }) => {
    const p = pickerById(page, 'custom');

    await attachEventRecorder(p, ['action']);
    await inputOf(p).click();
    await expect(calendarOf(p)).toBeVisible();

    // The custom button ({ id: 'reset', text: 'Reset' }) renders data-action="custom" data-id="reset".
    await p.locator('.drp__button[data-action="custom"][data-id="reset"]').click();

    const events = await getCaptured(p, 'action');
    // Dispatched once, on the host (not composed, not re-emitted).
    expect(events.length).toBe(1);
});

// =============================================================================
// programmatic API
// =============================================================================

test('setting .value populates the input field', async ({ page }) => {
    const p = pickerById(page, 'basic');

    await p.evaluate((el: any) => { el.value = '2026-07-04'; });
    await expect(inputOf(p)).toHaveValue('2026-07-04');
});

test('setting .isDisabled = true disables the input element', async ({ page }) => {
    const p = pickerById(page, 'basic');

    await p.evaluate((el: any) => { el.isDisabled = true; });
    await expect(inputOf(p)).toBeDisabled();

    // Setting back to false re-enables.
    await p.evaluate((el: any) => { el.isDisabled = false; });
    await expect(inputOf(p)).toBeEnabled();
});

test('an ancestor <fieldset disabled> disables the input (core isEffectivelyDisabled)', async ({ page }) => {
    const p = pickerById(page, 'basic');
    await p.evaluate((el: any) => {
        const fs = document.createElement('fieldset');
        el.parentElement.insertBefore(fs, el);
        fs.appendChild(el);
        fs.disabled = true;
    });
    await expect(inputOf(p)).toBeDisabled();
    expect(await p.evaluate((el: any) => el.isDisabled)).toBe(false); // the fieldset never writes isDisabled
    await p.evaluate((el: any) => { el.parentElement.disabled = false; });
    await expect(inputOf(p)).toBeEnabled();
});

test('disabled attribute -> isDisabled = false re-enables (reflects; not stuck by formDisabledCallback)', async ({ page }) => {
    const p = pickerById(page, 'basic');
    await p.evaluate((el: any) => el.setAttribute('disabled', ''));
    await expect(inputOf(p)).toBeDisabled();
    expect(await p.evaluate((el: any) => el.matches(':disabled'))).toBe(true);
    await p.evaluate((el: any) => { el.isDisabled = false; });
    expect(await p.evaluate((el: any) => el.hasAttribute('disabled'))).toBe(false);
    await expect(inputOf(p)).toBeEnabled();
    expect(await p.evaluate((el: any) => el.matches(':disabled'))).toBe(false);
    await inputOf(p).click();
    await expect(calendarOf(p)).toBeVisible();
});

test('fieldset toggle while disabled by its own attribute, then the attribute cleared', async ({ page }) => {
    const p = pickerById(page, 'basic');
    await p.evaluate((el: any) => {
        const fs = document.createElement('fieldset');
        el.parentElement.insertBefore(fs, el);
        fs.appendChild(el);
        fs.disabled = true;
        el.isDisabled = true;
    });
    await expect(inputOf(p)).toBeDisabled();
    // Fieldset re-enabled: still disabled by the own attribute.
    await p.evaluate((el: any) => { el.parentElement.disabled = false; });
    await expect(inputOf(p)).toBeDisabled();
    // Own attribute cleared: enabled.
    await p.evaluate((el: any) => { el.isDisabled = false; });
    await expect(inputOf(p)).toBeEnabled();
    // Fieldset disabled again: disabled, isDisabled untouched.
    await p.evaluate((el: any) => { el.parentElement.disabled = true; });
    await expect(inputOf(p)).toBeDisabled();
    expect(await p.evaluate((el: any) => el.isDisabled)).toBe(false);
    await p.evaluate((el: any) => { el.parentElement.disabled = false; });
    await expect(inputOf(p)).toBeEnabled();
});

test('isDisabled = true suppresses calendar open even via programmatic clicks', async ({ page }) => {
    const p = pickerById(page, 'basic');

    await p.evaluate((el: any) => { el.isDisabled = true; });

    // Force a click past the browser's pointer-events block on the input
    // and confirm the picker still doesn't open (open() guards on input.disabled).
    await inputOf(p).click({ force: true });
    await expect(calendarOf(p)).toBeHidden();

    // Re-enabling restores normal open behavior.
    await p.evaluate((el: any) => { el.isDisabled = false; });
    await inputOf(p).click();
    await expect(calendarOf(p)).toBeVisible();
});

test('setting .isOpen = true opens the calendar, false closes it', async ({ page }) => {
    const p = pickerById(page, 'basic');

    await p.evaluate((el: any) => { el.isOpen = true; });
    await expect(calendarOf(p)).toBeVisible();

    await p.evaluate((el: any) => { el.isOpen = false; });
    await expect(calendarOf(p)).toBeHidden();
});

// =============================================================================
// updateOptions
// =============================================================================

test('updateOptions on a non-structural key preserves the existing selection', async ({ page }) => {
    const p = pickerById(page, 'updateopts');

    // Commit a range.
    await inputOf(p).click();
    await dayByDate(p, '2026-06-10').click();
    await dayByDate(p, '2026-06-15').click();
    await expect(inputOf(p)).toHaveValue('2026-06-10 - 2026-06-15');

    // Now toggle a non-structural option (highlight-disabled-in-range) on the element.
    await p.evaluate(async (el: any) => {
        el.shouldHighlightDisabledInRange = false;
        await el.whenSettled();
    });

    // Selection still there.
    await expect(inputOf(p)).toHaveValue('2026-06-10 - 2026-06-15');
});

test('a structural key rebuilds the calendar (3 month columns after visibleMonthCount = 3)', async ({ page }) => {
    const p = pickerById(page, 'updateopts');

    await p.evaluate(async (el: any) => {
        el.visibleMonthCount = 3;
        await el.whenSettled();
    });
    await inputOf(p).click();
    await expect(p.locator('.drp__days')).toHaveCount(3);
});
