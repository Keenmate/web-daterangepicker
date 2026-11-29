import { test, expect, Page, Locator, pickerById, loadFixture, attachEventRecorder, getRecordedEvents } from './fixtures';

/**
 * Sizing is one unit: `--drp-rem` scales the field, the calendar popup and the icons together
 * (web-multiselect's model — no size attribute; presets xs 8px / sm 9px / md 10px / lg 12px / xl 14px).
 * Consumer-supplied CSS variables propagate into the shadow DOM via inherited custom properties.
 *
 * Fixture: test/sizing-theming.html
 */

const PAGE = 'sizing-theming';

test.beforeEach(async ({ page }) => {
    await loadFixture(page, PAGE);
    await page.waitForFunction(() => !!customElements.get('web-daterangepicker'));
    await page.evaluate(() => Promise.all([...document.querySelectorAll('web-daterangepicker')].map((el: any) => el.whenReady())));
});

const field = (p: Locator) => p.locator('.drp__input-wrapper').evaluate((w: Element) => {
    const cs = getComputedStyle(w);
    const glyph = w.querySelector('.drp__input-calendar [data-drp-icon] > *')!.getBoundingClientRect();
    return { height: w.getBoundingClientRect().height, font: parseFloat(cs.fontSize), padH: parseFloat(cs.paddingLeft), icon: glyph.width };
});

const popup = async (p: Locator) => {
    await p.locator('input.drp__input').click();
    await expect(p.locator('.drp__picker')).toBeVisible();
    const m = await p.locator('.drp__picker').evaluate((pk: Element) => {
        const day = pk.querySelector('.drp__day')!.getBoundingClientRect();
        const nav = pk.querySelector('.drp__nav--next [data-drp-icon] > *')!.getBoundingClientRect();
        return { width: pk.getBoundingClientRect().width, day: day.width, dayFont: parseFloat(getComputedStyle(pk.querySelector('.drp__day')!).fontSize), nav: nav.width };
    });
    await closePicker(p);
    return m;
};
const closePicker = (p: Locator) => p.evaluate((el: any) => el.close());

test('the default field is the md metrics off --drp-rem 10px: 35px tall, 14px text, 12px inline padding, 1em icon', async ({ page }) => {
    const f = await field(pickerById(page, 'rem10'));
    expect(f.height).toBeCloseTo(35, 0);
    expect(f.font).toBeCloseTo(14, 1);
    expect(f.padH).toBeCloseTo(12, 1);
    expect(f.icon).toBeCloseTo(14, 0);
});

test('--drp-rem 8px / 14px scale the field, its icons and the calendar popup proportionally', async ({ page }) => {
    const base = { f: await field(pickerById(page, 'rem10')), c: await popup(pickerById(page, 'rem10')) };
    for (const [id, k] of [['rem8', 0.8], ['rem14', 1.4]] as const) {
        const p = pickerById(page, id);
        const f = await field(p);
        expect(f.height, id).toBeCloseTo(base.f.height * k, 0);
        expect(f.font, id).toBeCloseTo(base.f.font * k, 1);
        expect(f.padH, id).toBeCloseTo(base.f.padH * k, 1);
        expect(f.icon, id).toBeCloseTo(base.f.icon * k, 0);
        const c = await popup(p);
        expect(c.dayFont / base.c.dayFont, id).toBeCloseTo(k, 1);
        expect(c.day / base.c.day, id).toBeCloseTo(k, 1);
        expect(c.nav / base.c.nav, id).toBeCloseTo(k, 1);
        expect(c.width / base.c.width, id).toBeCloseTo(k, 1);
    }
});

test('one field metric is tweaked through its own variable (--drp-input-height)', async ({ page }) => {
    expect((await field(pickerById(page, 'tall'))).height).toBeCloseTo(50, 0);
});

test('the removed input-size attribute is simply unknown: no property, no size class, default metrics', async ({ page }) => {
    const p = pickerById(page, 'legacy-size');
    const r = await p.evaluate((el: any) => ({
        hasProp: 'inputSize' in el,
        observed: (el.constructor as any).observedAttributes.includes('input-size'),
        classes: [...el.shadowRoot.querySelectorAll('.drp__input, .drp__input-wrapper')].map((e: Element) => e.className).join(' '),
    }));
    expect(r.hasProp).toBe(false);
    expect(r.observed).toBe(false);
    expect(r.classes).not.toMatch(/--xl|--xs|--sm|--lg|--md/);
    expect((await field(p)).height).toBeCloseTo(35, 0);
});

test('calendar-placement is a closed set: an unknown placement is refused; unset reads null (bottom-start)', async ({ page }) => {
    const p = pickerById(page, 'rem10');
    await attachEventRecorder(p, ['input-rejected'], { mapDetail: (d: any) => d.configKey });
    const result = await p.evaluate(async (el: any) => {
        el.calendarPlacement = 'top-end';
        el.setAttribute('calendar-placement', 'sideways');
        await el.whenSettled();
        const kept = el.calendarPlacement;
        el.calendarPlacement = null;
        await el.whenSettled();
        return { kept, cleared: el.calendarPlacement };
    });
    expect((await getRecordedEvents(page, 'input-rejected')).map((event) => event.detail)).toEqual(['calendarPlacement']);
    expect(result.kept).toBe('top-end');
    expect(result.cleared).toBeNull();
});

test('a CSS variable declared on the host inherits into the shadow DOM', async ({ page }) => {
    const p = pickerById(page, 'themed');
    await p.locator('input').click();

    // Resolve the inherited variable from inside the shadow DOM. CSS custom
    // properties cross the shadow boundary via normal inheritance — so a
    // declaration on the host should be readable on any shadow descendant.
    const value = await p.locator('.drp__picker').evaluate(
        el => getComputedStyle(el).getPropertyValue('--drp-day-bg-selected').trim()
    );
    expect(value).toBe('rgb(11, 22, 33)');
});
