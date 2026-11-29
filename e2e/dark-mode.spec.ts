import { test, expect, Page, Locator, dayByDate, loadFixture, getRenderedColors, getRenderedContrast, waitForAnimations } from './fixtures';

/**
 * Basic dark-mode contrast checks.
 *
 * The component doesn't ship a "dark mode" per se — consumers compose dark themes by
 * overriding `--base-*` and `--drp-*` CSS variables. These specs verify that the
 * library's defaults don't produce illegible state transitions (e.g. white-on-light-gray
 * hover) when a consumer applies a dark palette.
 *
 * Strategy:
 *   1. Render three pickers — fully-themed, minimal-override, and zero-override (pure OS
 *      color-scheme inheritance).
 *   2. Open the calendar, hover or focus a day cell, and verify the rendered cell's text
 *      vs background contrast ratio meets WCAG AA for non-text UI (≥ 3:1).
 *
 * Fixture: test/dark-mode.html (all pickers pinned to initial-date="2026-06-15").
 */

const PAGE = 'dark-mode';

function picker(page: Page, id: string): Locator {
    return page.locator(`#${id}`);
}

function input(p: Locator): Locator {
    return p.locator('input');
}

function calendar(p: Locator): Locator {
    return p.locator('.drp__picker');
}

/**
 * APCA lightness contrast (Lc, APCA-W3 0.0.98G) of text on a background, both [r, g, b] 0-255.
 * The contract picks text on fills by APCA (`--base-on-<role>-text-color`) and requires
 * |Lc| >= 45 for every default fill, so fills are measured the same way here. Kept here: the
 * devkit's contrast helpers are WCAG 2 only (no APCA); the colours come from its getRenderedColors.
 */
function apcaLc(text: readonly number[], bg: readonly number[]): number {
    const y = ([r, g, b]: readonly number[]) => {
        const v = 0.2126729 * (r / 255) ** 2.4 + 0.7151522 * (g / 255) ** 2.4 + 0.072175 * (b / 255) ** 2.4;
        return v < 0.022 ? v + (0.022 - v) ** 1.414 : v;
    };
    const yt = y(text), yb = y(bg);
    if (yb > yt) {
        const s = (yb ** 0.56 - yt ** 0.57) * 1.14;
        return s < 0.1 ? 0 : (s - 0.027) * 100;
    }
    const s = (yb ** 0.65 - yt ** 0.62) * 1.14;
    return s > -0.1 ? 0 : (s + 0.027) * 100;
}

async function open(p: Locator): Promise<void> {
    await input(p).click();
    await expect(calendar(p)).toHaveClass(/drp__picker--visible/);
}

test.beforeEach(async ({ page }) => {
    await loadFixture(page, PAGE);
});

test('day hover state stays readable on a dark page', async ({ page }) => {
    const p = picker(page, 'drp-dark');
    await open(p);

    const day = dayByDate(p, '2026-06-20');
    await day.hover();
    await waitForAnimations(day); // the hover background-color transition

    // The cell's text over what is painted behind it (its possibly translucent hover background
    // over the calendar's) — what the eye actually sees.
    const ratio = await getRenderedContrast(day);
    // WCAG AA for non-text UI components is 3:1. Body-text AA is 4.5:1.
    // Hover state should clear the lower bar; if it doesn't, the day is illegible.
    expect(ratio, `hover contrast ratio was ${ratio.toFixed(2)}:1 — needs at least 3:1`).toBeGreaterThanOrEqual(3);
});

test('day hover stays readable when only the page declares color-scheme: dark', async ({ page }) => {
    // Regression test for the `light-dark()` fallbacks. The picker has zero --base-* /
    // --drp-* overrides — every color comes from the library defaults. The fixture's <body>
    // declares `color-scheme: dark`, which inherits into the picker's shadow DOM and makes
    // our `light-dark(<light>, <dark>)` fallbacks resolve to the dark branch.
    //
    // This is the dhl-rdm-organiogram pattern: an app with a dark visual theme that signals
    // its intent via `color-scheme: dark` on body. The library should "just work" on such
    // an app without the consumer enumerating ~15 CSS variable overrides.
    const p = picker(page, 'drp-dark-auto');
    await open(p);

    const day = dayByDate(p, '2026-06-20');
    await day.hover();
    await waitForAnimations(day); // the hover background-color transition

    // The cell's text over what is painted behind it (its possibly translucent hover background
    // over the calendar's) — what the eye actually sees.
    const ratio = await getRenderedContrast(day);
    expect(ratio, `hover contrast ratio was ${ratio.toFixed(2)}:1 — needs at least 3:1`).toBeGreaterThanOrEqual(3);
});

test('day hover state stays readable with only minimal dark-theme overrides', async ({ page }) => {
    // Regression test for the variable-fallback fix: --drp-primary-bg used to fall back to
    // a bare `var(--base-main-bg)`, which made the hover color collapse onto the panel
    // background in dark themes. Now it mixes 8% of the current text color into the main
    // background, so the highlight stays visible even when the consumer only overrides
    // the obvious text + background variables.
    const p = picker(page, 'drp-dark-minimal');
    await open(p);

    const day = dayByDate(p, '2026-06-20');
    await day.hover();
    await waitForAnimations(day); // the hover background-color transition

    // The cell's text over what is painted behind it (its possibly translucent hover background
    // over the calendar's) — what the eye actually sees.
    const ratio = await getRenderedContrast(day);
    expect(ratio, `hover contrast ratio was ${ratio.toFixed(2)}:1 — needs at least 3:1`).toBeGreaterThanOrEqual(3);
});

test('selected day stays readable on a dark page', async ({ page }) => {
    const p = picker(page, 'drp-dark');
    await open(p);

    await dayByDate(p, '2026-06-20').click();
    // Reopen to inspect class state (single mode with default auto-close closes the picker).
    await open(p);

    const selected = p.locator('.drp__day--selected').first();
    await expect(selected).toHaveCount(1);

    // The selected day is the accent FILL with the contract's text-on-fill (black or white
    // picked by APCA), so it is held to the contract's fill rule: |Lc| >= 45. (WCAG 2 under-
    // rates white on bright mid-tones such as the default sky accent: 2.8:1, Lc ~ 60.)
    await waitForAnimations(selected);
    const { foreground: text, background: bg } = await getRenderedColors(selected);
    const lc = Math.abs(apcaLc(text, bg));
    expect(lc, `selected day APCA contrast was Lc ${lc.toFixed(1)} — needs at least 45`).toBeGreaterThanOrEqual(45);
});
