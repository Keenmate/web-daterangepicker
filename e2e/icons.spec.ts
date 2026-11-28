import { test, expect, pickerById, dayByDate, open } from './fixtures';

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
    await page.goto('/test/icons.html');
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
        (window as any).__calls = calls;
        return el.whenSettled();
    }, BUTTONS);
    // Element hook answered 'star' → the page hook is not asked for it.
    await expect(icon(page, 'word').locator('b.mine')).toHaveCount(1);
    // Element hook said null for the class list → the page hook decides.
    await expect(icon(page, 'font').locator('b.page-fasolidfaflag')).toHaveCount(1);
    // Built-in stays the mask.
    await expect(icon(page, 'builtin').locator('.km-icon.drp__icon--check')).toHaveCount(1);
    const calls: string[] = await page.evaluate(() => (window as any).__calls);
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
