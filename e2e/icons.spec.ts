import { test, expect, pickerById, dayByDate, open, loadFixture } from './fixtures';

/**
 * Action-button icons are data read by core `renderIcon` (SPEC §12.33): markup raw, a built-in name masked (no hook
 * sees it), the element's `renderIconCallback`, then the page-wide one (`null` = not mine), an ASCII class list →
 * `<i class="drp__icon …">`, anything else escaped text. Fixture: test/icons.html.
 */
const BUTTONS = [
    { id: 'svg', text: 'Svg', icon: '<svg class="probe" viewBox="0 0 1 1"></svg>' },
    { id: 'builtin', text: 'Built-in', icon: 'check' },
    { id: 'font', text: 'Font', icon: 'fa-solid fa-flag' },
    { id: 'word', text: 'Word', icon: 'star' },
    { id: 'emoji', text: 'Emoji', icon: '🚀' },
    { id: 'text', text: 'Text', icon: '1 < 2 <b>' },
];

test.beforeEach(async ({ page }) => {
    await loadFixture(page, 'icons');
    await page.waitForFunction(() => !!customElements.get('web-daterangepicker'));
});

const icon = (page: any, id: string) => pickerById(page, 'icons').locator(`.drp__button[data-id="${id}"] .drp__button-icon`);

async function setButtons(page: any) {
    await pickerById(page, 'icons').evaluate((el: any, buttons) => { el.actionButtons = buttons; return el.whenSettled(); }, BUTTONS);
}

test('no hook: markup raw, a built-in masked, a class list an icon-font <i>, other text escaped', async ({ page }) => {
    await setButtons(page);
    await expect(icon(page, 'svg').locator('svg.probe')).toHaveCount(1);
    await expect(icon(page, 'builtin').locator('.km-icon.drp__icon--check')).toHaveCount(1);
    await expect(icon(page, 'font').locator('i.drp__icon.fa-solid.fa-flag[aria-hidden="true"]')).toHaveCount(1);
    // A one-word name that is NOT built-in is an icon-font class now (core rc25), not a mask.
    await expect(icon(page, 'word').locator('i.drp__icon.star')).toHaveCount(1);
    await expect(icon(page, 'word').locator('.km-icon')).toHaveCount(0);
    await expect(icon(page, 'emoji')).toHaveText('🚀');
    await expect(icon(page, 'text')).toHaveText('1 < 2 <b>');
    await expect(icon(page, 'text').locator('b')).toHaveCount(0);
    // The icon-font <i> is a fixed glyph (flex: none).
    expect(await icon(page, 'font').locator('i').evaluate((el: Element) => getComputedStyle(el).flexShrink)).toBe('0');
});

test('the element hook beats the page hook; null falls through; a built-in never reaches a hook', async ({ page }) => {
    await pickerById(page, 'icons').evaluate((el: any, buttons) => {
        const calls: string[] = [];
        (window as any).components.renderIconCallback = (name: string) => {
            calls.push(`page:${name}`);
            return `<b class="page-${name.replace(/\W/g, '')}"></b>`;
        };
        el.renderIconCallback = (name: string, ctx: any) => {
            calls.push(`el:${name}:${ctx.component}:${ctx.prefix}:${ctx.element === el}:${ctx.item?.id}`);
            return name === 'star' ? '<b class="mine"></b>' : null;
        };
        el.actionButtons = buttons;
        (window as any).fixture.calls = calls;
        return el.whenSettled();
    }, BUTTONS);
    // Element hook answered 'star' → the page hook is not asked for it.
    await expect(icon(page, 'word').locator('b.mine')).toHaveCount(1);
    // Element hook said null for the class list → the page hook decides.
    await expect(icon(page, 'font').locator('b.page-fasolidfaflag')).toHaveCount(1);
    // Built-in stays the mask.
    await expect(icon(page, 'builtin').locator('.km-icon.drp__icon--check')).toHaveCount(1);
    const calls: string[] = await page.evaluate(() => (window as any).fixture.calls);
    expect(calls).toContain('el:star:web-daterangepicker:drp:true:word');
    expect(calls).not.toContain('page:star');
    expect(calls).toContain('page:fa-solid fa-flag');
    expect(calls.some((c) => c.includes(':check'))).toBe(false);
    expect(calls.some((c) => c.startsWith('page:<') || c.startsWith('el:<'))).toBe(false);
});

test('changing renderIconCallback re-renders the action bar in place', async ({ page }) => {
    await setButtons(page);
    const p = pickerById(page, 'icons');
    await expect(icon(page, 'word').locator('i.drp__icon.star')).toHaveCount(1);
    await p.evaluate((el: any) => { el.renderIconCallback = (name: string) => (name === 'star' ? '<b class="late"></b>' : null); });
    await expect(icon(page, 'word').locator('b.late')).toHaveCount(1);
    await p.evaluate((el: any) => { el.renderIconCallback = null; });
    await expect(icon(page, 'word').locator('i.drp__icon.star')).toHaveCount(1);
});

test.describe('page-wide renderIconCallback assigned after render (core iconsChanged, C-CA-40)', () => {
    test.afterEach(async ({ page }) => {
        await page.evaluate(() => { (window as any).components.renderIconCallback = null; });
    });

    test('inline: the icons repaint, the selection stays', async ({ page }) => {
        await setButtons(page);
        const p = pickerById(page, 'icons');
        await p.evaluate((el: any) => { el.selectedDate = new Date(2026, 5, 18); return el.whenSettled(); });
        await expect(icon(page, 'word').locator('i.drp__icon.star')).toHaveCount(1);
        await page.evaluate(() => {
            (window as any).components.renderIconCallback = (name: string) => (name === 'star' ? '<b data-test-icon>x</b>' : null);
        });
        await expect(icon(page, 'word').locator('b[data-test-icon]')).toHaveCount(1);
        await expect(dayByDate(p, '2026-06-18')).toHaveClass(/drp__day--selected/);
        // Cleared again → back to the icon-font class.
        await page.evaluate(() => { (window as any).components.renderIconCallback = null; });
        await expect(icon(page, 'word').locator('i.drp__icon.star')).toHaveCount(1);
    });

    test('floating: an open calendar stays open and keeps the selection', async ({ page }) => {
        const p = pickerById(page, 'icons-floating');
        await p.evaluate((el: any, buttons) => {
            el.actionButtons = buttons;
            el.selectedDate = new Date(2026, 5, 18);
            return el.whenSettled().then(() => el.open());
        }, BUTTONS);
        await expect.poll(() => p.evaluate((el: any) => el.isOpen)).toBe(true);
        const word = p.locator('.drp__button[data-id="word"] .drp__button-icon');
        await expect(word.locator('i.drp__icon.star')).toHaveCount(1);
        await page.evaluate(() => {
            (window as any).components.renderIconCallback = (name: string) => (name === 'star' ? '<b data-test-icon>x</b>' : null);
        });
        await expect(word.locator('b[data-test-icon]')).toHaveCount(1);
        expect(await p.evaluate((el: any) => el.isOpen)).toBe(true);
        await expect(dayByDate(p, '2026-06-18')).toHaveClass(/drp__day--selected/);
    });
});

/**
 * The picker's own named icons (rulebook C-CA-42): `prevMonth` / `nextMonth` (the nav arrows), `clearSelection`
 * (the input ✕). `el.icons` / the `icons` JSON attribute / the page-wide `window.components.icons`
 * (`'web-daterangepicker.<name>'` before `'<name>'`) replace one by name; unmapped names keep the masked glyph.
 */
test.describe('named icons (icons input, C-CA-42)', () => {
    test.afterEach(async ({ page }) => {
        await page.evaluate(() => { (window as any).components.icons = null; });
    });

    const slot = (p: any, sel: string, name: string) => p.locator(`${sel} [data-drp-icon="${name}"]`);

    test('defaults: every named slot holds the masked drp glyph', async ({ page }) => {
        const p = await open(page, 'named');
        await expect(slot(p, '.drp__nav--prev', 'prevMonth').locator('.drp__glyph--prevMonth')).toHaveCount(1);
        await expect(slot(p, '.drp__nav--next', 'nextMonth').locator('.drp__glyph--nextMonth')).toHaveCount(1);
        await expect(slot(p, '.drp__input-clear', 'clearSelection').locator('.drp__glyph--clearSelection')).toHaveCount(1);
        await expect(slot(p, '.drp__input-calendar', 'calendar').locator('.drp__glyph--calendar')).toHaveCount(1);
    });

    test('an el.icons entry replaces a named icon; the others keep their glyph', async ({ page }) => {
        const p = await open(page, 'named');
        await p.evaluate((el: any) => {
            el.icons = { prevMonth: '<b class="my-prev">&lt;</b>', clearSelection: 'fa-solid fa-xmark' };
            return el.whenSettled();
        });
        await expect(slot(p, '.drp__nav--prev', 'prevMonth').locator('b.my-prev')).toHaveCount(1);
        await expect(slot(p, '.drp__input-clear', 'clearSelection').locator('i.drp__icon.fa-solid.fa-xmark')).toHaveCount(1);
        await expect(slot(p, '.drp__nav--next', 'nextMonth').locator('.drp__glyph--nextMonth')).toHaveCount(1);
        // The nav still works through the replaced icon.
        await p.locator('.drp__nav--prev b.my-prev').first().click();
        await expect(p.locator('.drp__month-year').first()).toContainText('May');
    });

    test('closeMessage: the message × is text by default and replaced by name; closing still works', async ({ page }) => {
        const p = await open(page, 'named');
        await p.evaluate((el: any) => el.showMessage('Heads up', { variant: 'info' }));
        const close = p.locator('.drp__message-close');
        await expect(close.locator('[data-drp-icon="closeMessage"]')).toHaveText('×');
        await expect(close).toBeVisible();
        await p.evaluate((el: any) => { el.icons = { closeMessage: 'fa-solid fa-xmark' }; return el.whenSettled(); });
        await expect(close.locator('[data-drp-icon="closeMessage"] i.drp__icon.fa-xmark')).toHaveCount(1);
        await close.click();
        await expect(p.locator('.drp__message')).not.toHaveClass(/drp__message--visible/);
    });

    test('the icons JSON attribute replaces a named icon', async ({ page }) => {
        const p = pickerById(page, 'named-attr');
        await expect(slot(p, '.drp__nav--next', 'nextMonth').locator('b.attr-next')).toHaveCount(1);
        await expect(slot(p, '.drp__nav--prev', 'prevMonth').locator('.drp__glyph--prevMonth')).toHaveCount(1);
    });

    test('the page-wide window.components.icons replaces a named icon ("web-daterangepicker.<name>" first); el.icons wins', async ({ page }) => {
        const p = await open(page, 'named');
        await page.evaluate(() => {
            (window as any).components.icons = {
                'web-daterangepicker.nextMonth': '<b data-page-tag>t</b>',
                nextMonth: '<b data-page-plain>p</b>',
                prevMonth: '<b data-page-prev>p</b>',
            };
        });
        await expect(slot(p, '.drp__nav--next', 'nextMonth').locator('b[data-page-tag]')).toHaveCount(1);
        await expect(slot(p, '.drp__nav--prev', 'prevMonth').locator('b[data-page-prev]')).toHaveCount(1);
        await p.evaluate((el: any) => { el.icons = { prevMonth: '<b data-el-prev>e</b>' }; return el.whenSettled(); });
        await expect(slot(p, '.drp__nav--prev', 'prevMonth').locator('b[data-el-prev]')).toHaveCount(1);
        // Cleared → back to the glyph.
        await p.evaluate((el: any) => { el.icons = null; return el.whenSettled(); });
        await page.evaluate(() => { (window as any).components.icons = null; });
        await expect(slot(p, '.drp__nav--next', 'nextMonth').locator('.drp__glyph--nextMonth')).toHaveCount(1);
        await expect(slot(p, '.drp__nav--prev', 'prevMonth').locator('.drp__glyph--prevMonth')).toHaveCount(1);
    });

    test('changing el.icons at runtime repaints in place: selection, shown month and the open calendar kept', async ({ page }) => {
        const p = await open(page, 'named');
        await p.locator('.drp__nav--next').first().click();
        await expect(p.locator('.drp__month-year').first()).toContainText('July');
        await dayByDate(p, '2026-07-09').click();
        await p.evaluate((el: any) => el.open());
        await expect.poll(() => p.evaluate((el: any) => el.isOpen)).toBe(true);
        const month = await p.locator('.drp__month-year').first().textContent();
        await p.evaluate((el: any) => { el.icons = { nextMonth: '<b class="late-next">&gt;</b>' }; return el.whenSettled(); });
        await expect(slot(p, '.drp__nav--next', 'nextMonth').locator('b.late-next')).toHaveCount(1);
        expect(await p.evaluate((el: any) => el.isOpen)).toBe(true);
        await expect(p.locator('.drp__month-year').first()).toHaveText(month!);
        await expect(dayByDate(p, '2026-07-09')).toHaveClass(/drp__day--selected/);
    });

    test('calendar: the input shows the calendar icon after the ✕ (decorative, sized, RTL-mirrored); el.icons replaces it in place', async ({ page }) => {
        const p = pickerById(page, 'named');
        const wrapper = p.locator('.drp__input-wrapper');
        const cal = wrapper.locator('> .drp__input-calendar');
        const clear = wrapper.locator('> .drp__input-clear');
        await expect(cal.locator('[data-drp-icon="calendar"] .drp__glyph--calendar')).toBeVisible();
        await expect(clear).toBeVisible();
        // DOM order + geometry: input, ✕, calendar (flex items of the field); the ✕ ends before the icon starts, the text before the ✕.
        expect(await wrapper.evaluate((w: Element) => [...w.children].map((c) => c.className.split(' ')[0])))
            .toEqual(['drp__input', 'drp__input-clear', 'drp__input-calendar']);
        const geo = () => wrapper.evaluate((w: Element) => {
            const r = (sel: string) => w.querySelector(sel)!.getBoundingClientRect();
            const input = w.querySelector('input')!;
            const glyph = r('.drp__input-calendar [data-drp-icon] > *');
            return {
                input: r('input'), wrapper: w.getBoundingClientRect(), clear: r('.drp__input-clear'), cal: r('.drp__input-calendar'), glyphW: glyph.width,
                fontSize: parseFloat(getComputedStyle(input).fontSize),
                pointerEvents: getComputedStyle(w.querySelector('.drp__input-calendar')!).pointerEvents,
            };
        });
        const g = await geo();
        expect(g.clear.right).toBeLessThanOrEqual(g.cal.left + 0.5);
        expect(g.cal.right).toBeLessThan(g.wrapper.right);
        expect(g.input.right).toBeLessThanOrEqual(g.clear.left + 0.5); // text never runs under the ✕
        expect(g.glyphW).toBeCloseTo(g.fontSize, 0); // --drp-input-icon-size: 1em of the input font
        expect(g.pointerEvents).toBe('none');
        // A click on the icon reaches the input (opens the calendar).
        await page.mouse.click(g.cal.left + g.cal.width / 2, g.cal.top + g.cal.height / 2);
        await expect.poll(() => p.evaluate((el: any) => el.isOpen)).toBe(true);
        await p.evaluate((el: any) => el.close());
        // RTL: the flex row mirrors — the icon at the left edge, the ✕ to its right, the text after it.
        await p.evaluate((el: any) => { el.dir = 'rtl'; });
        const r = await geo();
        expect(r.cal.left).toBeLessThan(r.clear.left);
        expect(r.cal.left).toBeGreaterThan(r.wrapper.left);
        expect(r.clear.right).toBeLessThanOrEqual(r.input.left + 0.5);
        await p.evaluate((el: any) => { el.removeAttribute('dir'); });
        // el.icons replaces it in place (the same slot element).
        await cal.locator('[data-drp-icon="calendar"]').evaluate((s: any) => { s.__probe = true; });
        await p.evaluate((el: any) => { el.icons = { calendar: '<b class="x">C</b>' }; return el.whenSettled(); });
        await expect(cal.locator('[data-drp-icon="calendar"] b.x')).toHaveText('C');
        await expect(cal.locator('[data-drp-icon="calendar"] b.x')).toBeVisible();
        await expect(cal.locator('.drp__glyph--calendar')).toHaveCount(0);
        expect(await cal.locator('[data-drp-icon="calendar"]').evaluate((s: any) => s.__probe === true)).toBe(true);
    });

    test('calendar: the icon scales with --drp-rem and dims with a disabled field', async ({ page }) => {
        const p = pickerById(page, 'named');
        const glyphW = () => p.locator('.drp__input-calendar [data-drp-icon] > *').evaluate((e: Element) => e.getBoundingClientRect().width);
        const md = await glyphW();
        await p.evaluate((el: HTMLElement) => { el.style.setProperty('--drp-rem', '14px'); });
        const xl = await glyphW();
        expect(xl).toBeCloseTo(md * 1.4, 0);
        await p.evaluate((el: any) => { el.isDisabled = true; return el.whenSettled(); });
        // The disabled field (the wrapper) dims as a whole: icon opacity × field opacity.
        const op = await p.locator('.drp__input-calendar').evaluate((e: Element) =>
            parseFloat(getComputedStyle(e).opacity) * parseFloat(getComputedStyle(e.parentElement!).opacity));
        expect(op).toBeLessThan(0.6);
    });

    test('the element renderIconCallback sees the named icons (not built-in names) and a change repaints them', async ({ page }) => {
        const p = await open(page, 'named');
        await p.evaluate((el: any) => {
            el.renderIconCallback = (name: string) => (name === 'clearSelection' ? '<b class="hook-clear">x</b>' : null);
            return el.whenSettled();
        });
        await expect(slot(p, '.drp__input-clear', 'clearSelection').locator('b.hook-clear')).toHaveCount(1);
        await expect(slot(p, '.drp__nav--prev', 'prevMonth').locator('.drp__glyph--prevMonth')).toHaveCount(1);
    });
});
