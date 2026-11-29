import { test, expect, pickerById, calendarOf, loadFixture, expectUnchanged } from './fixtures';
import type { Locator } from '@playwright/test';

/**
 * The field is web-multiselect's flex layout: `.drp__input-wrapper` is the box (border, bg, radius, height,
 * inline padding, `:focus-within` ring) and lays out the borderless `<input>`, the ✕ and the calendar icon in a
 * row with `--drp-input-gap`. Fixture: test/input-field.html.
 */
test.beforeEach(async ({ page }) => {
    await loadFixture(page, 'input-field');
    await page.waitForFunction(() => !!customElements.get('web-daterangepicker'));
    await page.evaluate(() => Promise.all([...document.querySelectorAll('web-daterangepicker')].map((el: any) => el.whenReady())));
});

const geo = (p: Locator) => p.locator('.drp__input-wrapper').evaluate((w: Element) => {
    const rect = (e: Element) => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; };
    const cs = getComputedStyle(w);
    const input = w.querySelector('.drp__input')!;
    const ics = getComputedStyle(input);
    return {
        wrapper: rect(w), input: rect(input),
        clear: rect(w.querySelector('.drp__input-clear')!), cal: rect(w.querySelector('.drp__input-calendar')!),
        display: cs.display, gap: parseFloat(cs.columnGap), wrapperBorder: cs.borderTopWidth, wrapperShadow: cs.boxShadow,
        inputBorder: ics.borderTopWidth, inputBg: ics.backgroundColor, inputPadInline: [ics.paddingLeft, ics.paddingRight],
        inputFlex: [ics.flexGrow, ics.minWidth],
        positions: [...w.children].map((c) => getComputedStyle(c).position),
    };
});

test('the wrapper is the flex field box; the input is borderless; ✕ and calendar are static flex siblings after it', async ({ page }) => {
    const p = pickerById(page, 'field');
    await expect(p.locator('.drp__input-clear')).toBeVisible();
    const g = await geo(p);
    expect(g.display).toBe('flex');
    expect(g.wrapperBorder).not.toBe('0px');
    expect(g.inputBorder).toBe('0px');
    expect(g.inputBg).toBe('rgba(0, 0, 0, 0)');
    expect(g.inputPadInline).toEqual(['0px', '0px']);
    expect(g.inputFlex).toEqual(['1', '0px']);
    expect(g.positions).toEqual(['static', 'static', 'static']);
    expect(await p.locator('.drp__input-wrapper').evaluate((w: Element) => [...w.children].map((c) => c.className.split(' ')[0])))
        .toEqual(['drp__input', 'drp__input-clear', 'drp__input-calendar']);
    // In order, inside the box.
    expect(g.input.left).toBeGreaterThan(g.wrapper.left);
    expect(g.input.right).toBeLessThanOrEqual(g.clear.left + 0.5);
    expect(g.clear.right).toBeLessThanOrEqual(g.cal.left + 0.5);
    expect(g.cal.right).toBeLessThan(g.wrapper.right);
});

test('--drp-input-gap spaces the input, the ✕ and the calendar icon', async ({ page }) => {
    const p = pickerById(page, 'field');
    expect((await geo(p)).gap).toBeCloseTo(6, 0); // 0.6 × --drp-rem (10px)
    await p.evaluate((el: HTMLElement) => el.style.setProperty('--drp-input-gap', '20px'));
    const g = await geo(p);
    expect(g.gap).toBe(20);
    expect(g.cal.left - g.clear.right).toBeCloseTo(20, 0);
    expect(g.clear.left - g.input.right).toBeCloseTo(20, 0);
});

test('long text never runs under the icons (the input ends before the ✕ and scrolls inside)', async ({ page }) => {
    const p = pickerById(page, 'long');
    await expect(p.locator('.drp__input-clear')).toBeVisible();
    const g = await geo(p);
    expect(g.input.right).toBeLessThanOrEqual(g.clear.left + 0.5);
    expect(g.cal.right).toBeLessThanOrEqual(g.wrapper.right);
    expect(await p.locator('.drp__input').evaluate((i: HTMLInputElement) => i.scrollWidth > i.clientWidth)).toBe(true);
});

test('focus: the ring is on the wrapper (:focus-within), not the input', async ({ page }) => {
    const p = pickerById(page, 'field');
    expect((await geo(p)).wrapperShadow).toBe('none');
    await p.locator('.drp__input').focus();
    await expect.poll(async () => (await geo(p)).wrapperShadow).not.toBe('none');
    expect(await p.locator('.drp__input').evaluate((i: Element) => getComputedStyle(i).outlineStyle)).toBe('none');
});

test('focus: border + a solid ring of --drp-focus-color make one 2px line (base-css-variables 2.3.0, no halo)', async ({ page }) => {
    const p = pickerById(page, 'field');
    await p.locator('.drp__input').focus();
    // The focus colour, resolved on a probe inside the field; the border / ring settle after their transition.
    const read = () => p.locator('.drp__input-wrapper').evaluate((w: Element) => {
        const cs = getComputedStyle(w);
        const probe = document.createElement('i');
        probe.style.color = 'var(--drp-focus-color)';
        w.append(probe);
        const focus = getComputedStyle(probe).color;
        probe.remove();
        return { borderMatches: cs.borderTopColor === focus, borderWidth: cs.borderTopWidth, shadowIsRing: cs.boxShadow === `${focus} 0px 0px 0px 1px` };
    });
    await expect.poll(read).toEqual({ borderMatches: true, borderWidth: '1px', shadowIsRing: true });
});

test('a press on the calendar icon / the field padding focuses the input and opens the calendar; the popover anchors to the box', async ({ page }) => {
    const p = pickerById(page, 'field');
    const g = await geo(p);
    await page.mouse.click((g.cal.left + g.cal.right) / 2, (g.cal.top + g.cal.bottom) / 2);
    await expect(calendarOf(p)).toBeVisible();
    expect(await p.evaluate((el: any) => el.shadowRoot.activeElement?.classList.contains('drp__input'))).toBe(true);
    const box = await calendarOf(p).boundingBox();
    expect(Math.abs(box!.x - g.wrapper.left)).toBeLessThan(1.5); // bottom-start of the box, not of the inner input
    await p.evaluate((el: any) => el.close());
    await page.locator('h1').click();
    await expect.poll(() => p.evaluate((el: any) => el.isOpen)).toBe(false);
    // The inline-start padding (before the text).
    await page.mouse.click(g.wrapper.left + 3, (g.wrapper.top + g.wrapper.bottom) / 2);
    await expect.poll(() => p.evaluate((el: any) => el.isOpen)).toBe(true);
});

test('RTL: the row mirrors — calendar at the left edge, then the ✕, then the text', async ({ page }) => {
    const g = await geo(pickerById(page, 'rtl'));
    expect(g.cal.left).toBeGreaterThan(g.wrapper.left);
    expect(g.cal.right).toBeLessThanOrEqual(g.clear.left + 0.5);
    expect(g.clear.right).toBeLessThanOrEqual(g.input.left + 0.5);
    expect(g.input.right).toBeLessThan(g.wrapper.right);
});

test('--drp-rem 8px and 14px scale the field (3.5 rem tall); the icons stay inside the box', async ({ page }) => {
    for (const [id, height] of [['rem8', 28], ['rem14', 49]] as const) {
        const p = pickerById(page, id);
        await expect(p.locator('.drp__input-clear')).toBeVisible();
        const g = await geo(p);
        expect(g.wrapper.bottom - g.wrapper.top).toBeCloseTo(height, 0);
        for (const r of [g.clear, g.cal, g.input]) {
            expect(r.left).toBeGreaterThanOrEqual(g.wrapper.left);
            expect(r.right).toBeLessThanOrEqual(g.wrapper.right);
            expect(r.top).toBeGreaterThanOrEqual(g.wrapper.top - 0.5);
            expect(r.bottom).toBeLessThanOrEqual(g.wrapper.bottom + 0.5);
        }
    }
});

test('the ✕ scales with --drp-rem: its glyph = the calendar glyph, its box = glyph + a small rim, both centered', async ({ page }) => {
    const p = pickerById(page, 'field');
    const rems = [8, 9, 10, 12, 14]; // the xs / sm / md / lg / xl presets
    const boxes: number[] = [];
    for (const rem of rems) {
        await p.evaluate((el: HTMLElement, r) => { el.style.setProperty('--drp-rem', `${r}px`); }, rem);
        const m = await p.locator('.drp__input-wrapper').evaluate((w: Element) => {
            const r = (s: string) => w.querySelector(s)!.getBoundingClientRect();
            const clear = r('.drp__input-clear'), clearGlyph = r('.drp__input-clear .drp__icon-slot > *'), calGlyph = r('.drp__input-calendar .drp__icon-slot > *');
            const mid = (b: DOMRect) => b.top + b.height / 2;
            return { clearW: clear.width, clearGlyphW: clearGlyph.width, calGlyphW: calGlyph.width,
                fontSize: parseFloat(getComputedStyle(w).fontSize),
                clearMid: mid(clear), clearGlyphMid: mid(clearGlyph), calGlyphMid: mid(calGlyph), wrapperMid: mid(w.getBoundingClientRect()) };
        });
        const tag = `rem ${rem}`;
        expect(m.fontSize, tag).toBeCloseTo(1.4 * rem, 1);
        expect(m.calGlyphW, tag).toBeCloseTo(m.fontSize, 0); // calendar icon = 1em
        expect(m.clearGlyphW, tag).toBeCloseTo(m.calGlyphW, 1);
        expect(m.clearW, tag).toBeCloseTo(m.clearGlyphW + 0.4 * m.fontSize, 0); // box = glyph + 0.4em
        for (const y of [m.clearMid, m.clearGlyphMid, m.calGlyphMid]) expect(Math.abs(y - m.wrapperMid), tag).toBeLessThanOrEqual(1);
        boxes.push(m.clearW);
    }
    expect(boxes[0]).toBeLessThan(24);
    for (let i = 1; i < boxes.length; i++) expect(boxes[i]).toBeGreaterThan(boxes[i - 1]);
});

test('--drp-input-clear-size / --drp-input-clear-icon-size still override the field defaults', async ({ page }) => {
    const p = pickerById(page, 'rem8');
    await p.evaluate((el: HTMLElement) => { el.style.setProperty('--drp-input-clear-size', '30px'); el.style.setProperty('--drp-input-clear-icon-size', '20px'); });
    const m = await p.locator('.drp__input-clear').evaluate((b: Element) => ({
        box: b.getBoundingClientRect().width, glyph: b.querySelector('.drp__icon-slot > *')!.getBoundingClientRect().width,
    }));
    expect(m.box).toBeCloseTo(30, 0);
    expect(m.glyph).toBeCloseTo(20, 0);
});

// --- a value too long for the field: ellipsis + full-value tooltip -------------------------------

const hoverInput = async (p: Locator) => {
    await p.page().mouse.move(0, 0);
    const box = (await p.locator('.drp__input').boundingBox())!;
    await p.page().mouse.move(box.x + box.width / 2, box.y + box.height / 2);
};
const isClipped = (p: Locator) => p.locator('.drp__input').evaluate((i: HTMLInputElement) => i.scrollWidth > i.clientWidth + 1);

test('a clipped value ends in an ellipsis; hovering the field shows the full value in the drp tooltip', async ({ page }) => {
    const p = pickerById(page, 'range-10-160');
    expect(await isClipped(p)).toBe(true);
    expect(await p.locator('.drp__input').evaluate((i) => getComputedStyle(i).textOverflow)).toBe('ellipsis');
    await hoverInput(p);
    const tip = p.locator('.drp__value-tooltip');
    await expect(tip).toBeVisible();
    await expect(tip).toHaveText(await p.locator('.drp__input').inputValue());
    await expect(tip).toHaveClass(/drp__tooltip/);
    // Focus (typing) hides it and keeps it hidden.
    await p.locator('.drp__input').click();
    await expect(tip).toBeHidden();
});

test('a value that fits shows no tooltip; widening a clipped field until it fits drops it', async ({ page }) => {
    // The tooltip shows 300 ms after the hover (core createTooltip's show delay): run the page's
    // timers past it, then watch that nothing it queued shows one.
    await page.clock.install();
    const fits = pickerById(page, 'range-10-300');
    expect(await isClipped(fits)).toBe(false);
    await hoverInput(fits);
    await page.clock.runFor(500);
    expect(await expectUnchanged(() => fits.locator('.drp__value-tooltip').count())).toBe(0);

    const p = pickerById(page, 'range-10-160');
    await p.evaluate((el: HTMLElement) => { el.style.width = '400px'; });
    expect(await isClipped(p)).toBe(false);
    await hoverInput(p);
    await page.clock.runFor(500);
    expect(await expectUnchanged(() => p.locator('.drp__value-tooltip').count())).toBe(0);
});

test('a disabled clipped field still shows its full value on hover', async ({ page }) => {
    const p = pickerById(page, 'range-10-160');
    await p.evaluate(async (el: any) => { el.isDisabled = true; await el.whenSettled(); });
    await hoverInput(p);
    await expect(p.locator('.drp__value-tooltip')).toHaveText('06/10/2026 - 06/24/2026');
});
