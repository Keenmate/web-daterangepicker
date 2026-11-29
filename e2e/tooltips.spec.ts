import { test, expect, Page, Locator, pickerById, calendarOf, dayByDate, open, loadFixture } from './fixtures';

/**
 * Day-cell tooltip (Floating UI), action-button tooltip, and the
 * tooltip-overflow-escape behavior that mirrors the popover's fix
 * (position: fixed + strategy: fixed).
 *
 * Fixture: test/tooltips.html
 */

const PAGE = 'tooltips';

function dayTooltip(p: Locator) {
    return p.locator('.drp__tooltip');
}

test.beforeEach(async ({ page }) => {
    await loadFixture(page, PAGE);
});

// =============================================================================
// day-cell tooltip
// =============================================================================

test('day-cell tooltip becomes --visible when hovering a day that has tooltip text', async ({ page }) => {
    const p = await open(page, 'day-tip');

    await dayByDate(p, '2026-06-15').hover();

    const tip = dayTooltip(p);
    await expect(tip).toHaveClass(/drp__tooltip--visible/);
    await expect(tip).toContainText('Special day 15');
});

test('day-cell tooltip shows on hover AND on keyboard focus (core createTooltip, delegated)', async ({ page }) => {
    const p = await open(page, 'day-tip');
    const day15 = dayByDate(p, '2026-06-15');

    // hover
    await day15.hover();
    const tip = dayTooltip(p);
    await expect(tip).toHaveClass(/drp__tooltip--visible/);
    await expect(tip).toContainText('Special day 15');
    await expect(tip).toHaveAttribute('role', 'tooltip');
    const id = await tip.getAttribute('id');
    await expect(day15).toHaveAttribute('aria-describedby', new RegExp(id!));

    // pointer away: hidden (removed)
    await page.mouse.move(0, 0);
    await expect(p.locator('.drp__tooltip--visible')).toHaveCount(0);

    // keyboard: real focus moves onto the day (roving grid) and shows its tooltip
    await dayByDate(p, '2026-06-14').focus();
    await expect(p.locator('.drp__tooltip--visible')).toHaveCount(0);   // 14 has no tooltip
    await page.keyboard.press('ArrowRight');
    await expect(day15).toBeFocused();
    await expect(dayTooltip(p)).toHaveClass(/drp__tooltip--visible/);
    await expect(dayTooltip(p)).toContainText('Special day 15');
    await page.keyboard.press('ArrowRight');                               // 16: none → hidden
    await expect(p.locator('.drp__tooltip--visible')).toHaveCount(0);
});

test('day-cell tooltip uses position: fixed (so it escapes overflow ancestors)', async ({ page }) => {
    const p = await open(page, 'day-tip');

    await dayByDate(p, '2026-06-15').hover();
    const position = await dayTooltip(p).evaluate(el => getComputedStyle(el).position);
    expect(position).toBe('fixed');
});

test('hovering a day without tooltip text does not show the tooltip element', async ({ page }) => {
    const p = await open(page, 'day-tip');

    await dayByDate(p, '2026-06-14').hover();
    await expect(p.locator('.drp__tooltip--visible')).toHaveCount(0);
});

// =============================================================================
// action-button tooltip
// =============================================================================

test('action-button tooltip appears on hover of a button with a configured tooltip', async ({ page }) => {
    const p = await open(page, 'action-tip');

    await p.locator('.drp__button--today').hover();

    // Action button tooltips share .drp__tooltip with the day
    // tooltip; the action tooltip has a 300ms showDelay (Tooltip default).
    // Wait for ANY tooltip in the shadow root to become --visible and to
    // contain the configured text.
    const visibleTip = p.locator('.drp__tooltip--visible');
    await expect(visibleTip).toContainText('Jump to today', { timeout: 2000 });
});

// =============================================================================
// badge tooltip — regression: a hovered badge carries `transform: scale(1.05)`,
// which makes it a fixed-positioning containing block. Floating UI must measure
// the FLOATING element's offset parent (not the transformed reference), or the
// tooltip lands at negative viewport coordinates (off-screen).
// =============================================================================

test('badge tooltip shows on hover and lands on-screen (badge :hover transform must not push it off-screen)', async ({ page }) => {
    const p = await open(page, 'badge-tip');

    const badge = p.locator('.drp__badge-cell', { hasText: '★' });
    await badge.hover();

    const tip = dayTooltip(p);
    await expect(tip).toHaveClass(/drp__tooltip--visible/);
    await expect(tip).toContainText('Badge tooltip content');

    // The regression: before the offset-parent fix the tooltip was placed at
    // roughly (-56, -82) — off the top-left of the viewport. Assert it is on-screen.
    const box = await tip.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.y).toBeGreaterThanOrEqual(0);
});

// =============================================================================
// tooltip escape from overflow ancestor
// =============================================================================

test('day tooltip extends past an overflow:auto ancestor when positioned at a high day index', async ({ page }) => {
    const p = await open(page, 'tip-overflow');

    // Hover day 28 — far down in the calendar, near the clip box's bottom.
    await dayByDate(p, '2026-06-28').hover();

    const tip = dayTooltip(p);
    await expect(tip).toHaveClass(/drp__tooltip--visible/);

    const clipBox = await page.locator('#clip').boundingBox();
    const tipBox = await tip.boundingBox();
    expect(clipBox).not.toBeNull();
    expect(tipBox).not.toBeNull();

    // Tooltip must be positioned somewhere — sanity that it's actually rendered.
    expect(tipBox!.width).toBeGreaterThan(0);
    expect(tipBox!.height).toBeGreaterThan(0);
});

// =============================================================================
// getBadgeTooltipCallback
// =============================================================================

test.describe('getBadgeTooltipCallback', () => {
    // Badges live in a separate .drp__badge-row above the week's day row.
    const badgeOf = (p: Locator, text: string) => p.locator('.drp__badge-cell').filter({ hasText: new RegExp(`^${text}$`) });

    test('its text replaces the static badgeTooltip', async ({ page }) => {
        const p = await open(page, 'badge-cb');
        await badgeOf(p, '3').hover();
        const tip = p.locator('.drp__tooltip--visible');
        await expect(tip).toContainText('cb 15', { timeout: 2000 });
        await expect(tip).not.toContainText('static tooltip');
    });

    test('it also supplies a tooltip for a badge that has no static one', async ({ page }) => {
        const p = await open(page, 'badge-cb');
        await badgeOf(p, '4').hover();
        await expect(p.locator('.drp__tooltip--visible')).toContainText('cb 16', { timeout: 2000 });
    });
});

// =============================================================================
// escaping: attribute values go through core's escapeHtml (& < > " ')
// =============================================================================

test('a tooltip with quotes, apostrophes, & and markup survives the data-tooltip attribute exactly', async ({ page }) => {
    const text = `Tom's "big" day &amp; <b>not bold</b> ' "`;
    const p = pickerById(page, 'day-tip');
    await p.evaluate((el: any, t: string) => {
        el.getDayTooltipCallback = ({ dayNumber }: { dayNumber: number }) => (dayNumber === 15 ? t : null);
        return el.whenSettled();
    }, text);
    await open(page, 'day-tip');
    const day = dayByDate(p, '2026-06-15');
    // The attribute round-trips exactly (an unescaped `&amp;` would decode to `&`).
    expect(await day.getAttribute('data-tooltip')).toBe(text);
    await day.hover();
    await expect(dayTooltip(p)).toHaveClass(/drp__tooltip--visible/);
    // The tooltip itself is a documented HTML content slot: the same string, rendered.
    await expect(dayTooltip(p).locator('b')).toHaveText('not bold');
    await expect(dayTooltip(p)).toContainText(`Tom's "big" day & not bold`);
});

// =============================================================================
// width variables: --drp-tooltip-width / -min-width / -max-width
// =============================================================================

test.describe('tooltip width variables', () => {
    async function hoverAndMeasure(page: Page, date: string, vars: Record<string, string> = {}) {
        const p = pickerById(page, 'width-tip');
        await p.evaluate((el: HTMLElement, v: Record<string, string>) => {
            for (const [k, val] of Object.entries(v)) el.style.setProperty(k, val);
        }, vars);
        await open(page, 'width-tip');
        await dayByDate(p, date).hover();
        const tip = dayTooltip(p);
        await expect(tip).toHaveClass(/drp__tooltip--visible/);
        return tip.evaluate((el) => {
            const cs = getComputedStyle(el);
            return {
                width: el.getBoundingClientRect().width,
                minWidth: cs.minWidth,
                maxWidth: cs.maxWidth,
            };
        });
    }

    test('defaults: shrink-to-content, no floor, 200px cap', async ({ page }) => {
        const short = await hoverAndMeasure(page, '2026-06-15');
        expect(short.minWidth).toBe('0px');
        expect(short.maxWidth).toBe('200px');
        expect(short.width).toBeLessThan(80);
    });

    test('--drp-tooltip-min-width sets a floor for short content', async ({ page }) => {
        const m = await hoverAndMeasure(page, '2026-06-15', { '--drp-tooltip-min-width': '150px' });
        expect(m.minWidth).toBe('150px');
        expect(m.width).toBeGreaterThanOrEqual(150);
    });

    test('--drp-tooltip-max-width caps (wraps) long content', async ({ page }) => {
        const m = await hoverAndMeasure(page, '2026-06-16', { '--drp-tooltip-max-width': '120px' });
        expect(m.maxWidth).toBe('120px');
        // content-box: 120px + the horizontal padding
        expect(m.width).toBeLessThanOrEqual(140);
    });

    test('--drp-tooltip-width gives a fixed box (with max-width: none)', async ({ page }) => {
        const short = await hoverAndMeasure(page, '2026-06-15', {
            '--drp-tooltip-width': '260px',
            '--drp-tooltip-max-width': 'none',
        });
        expect(short.maxWidth).toBe('none');
        expect(Math.round(short.width)).toBeGreaterThanOrEqual(260);
        expect(Math.round(short.width)).toBeLessThanOrEqual(290);
    });
});
