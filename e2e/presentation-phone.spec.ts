import { test, expect, devices, loadFixture, expectBackEntryReleased, waitForAnimations, type Page } from './fixtures';

/**
 * Device-adaptive presentation (SPEC §12.9) on a PHONE. A `floating` picker with
 * `presentation="auto"` (default) resolves — via core's classifyDevice —
 * to `fullscreen` on a touch-primary device whose shorter viewport side < 600px.
 *
 * Device emulation must be top-level (Playwright forbids test.use in describe).
 * Fixture: test/presentation.html — a plain floating #picker, no overrides.
 */
// Device preset WITHOUT its `defaultBrowserType: 'webkit'` — the project decides the browser
// (otherwise this file launches WebKit even under --project=chromium).
const { defaultBrowserType: _ignored, ...PHONE } = devices['iPhone 13'];
test.use({ ...PHONE });

// Firefox has no `isMobile` emulation (Playwright refuses the option there).
test.skip(({ browserName }) => browserName === 'firefox', 'isMobile emulation is not supported in Firefox');

test('auto → fullscreen: opening shows the edge-to-edge sheet with a close header', async ({ page }) => {
  await loadFixture(page, 'presentation');
  const host = page.locator('#picker');
  await host.waitFor();

  // Open via the API (Playwright tap emulation is unreliable; real focus/tap works
  // on device — see triggers.spec.ts for open-trigger coverage).
  await host.evaluate(el => (el as any).open());

  const state = await host.evaluate(el => {
    const cal = el.shadowRoot?.querySelector('.drp__picker') ?? null;
    return {
      fullscreen: cal?.classList.contains('drp__picker--fullscreen') ?? false,
      visible: cal?.classList.contains('drp__picker--visible') ?? false,
      hasHeader: !!el.shadowRoot?.querySelector('.drp__fullscreen-header'),
      hasClose: !!el.shadowRoot?.querySelector('.drp__fullscreen-close'),
    };
  });
  expect(state.visible).toBe(true);
  expect(state.fullscreen).toBe(true);
  expect(state.hasHeader).toBe(true);
  expect(state.hasClose).toBe(true);
});

test('the ✕ close button dismisses the full-screen sheet', async ({ page }) => {
  await loadFixture(page, 'presentation');
  const host = page.locator('#picker');
  await host.waitFor();
  await host.evaluate(el => (el as any).open());
  await expect(host.locator('.drp__picker')).toHaveClass(/drp__picker--fullscreen/);

  await host.evaluate(el => (el.shadowRoot?.querySelector('.drp__fullscreen-close') as HTMLElement)?.click());
  await expect(host.locator('.drp__picker')).not.toHaveClass(/drp__picker--visible/);
});

test('headers.fullscreen shows a heading; ariaLabels.close is the ✕ ARIA label', async ({ page }) => {
  await loadFixture(page, 'presentation');
  const host = page.locator('#picker');
  await host.waitFor();
  await host.evaluate(async (el: any) => { el.labels = { 'headers.fullscreen': 'Choose dates', 'ariaLabels.close': 'Zavřít' }; await el.whenSettled(); el.open(); });
  await expect(host.locator('.drp__fullscreen-title')).toHaveText('Choose dates');
  await expect(host.locator('.drp__fullscreen-close')).toHaveAttribute('aria-label', 'Zavřít');
  await expect(host.locator('.drp__picker')).not.toHaveClass(/drp__picker--fs-merged-header/);
});

test('the sheet header is core sheet chrome: km-sheet-* classes, masked ✕ (no text), instance var override', async ({ page }) => {
  await loadFixture(page, 'presentation');
  const host = page.locator('#picker');
  await host.waitFor();
  await host.evaluate(async (el: any) => {
    el.labels = { 'headers.fullscreen': 'Choose dates' };
    el.style.setProperty('--drp-sheet-close-size', '50px');
    await el.whenSettled();
    el.open();
  });
  await expect(host.locator('.km-sheet-header .km-sheet-title')).toHaveText('Choose dates');
  const close = host.locator('.km-sheet-header .km-sheet-close');
  await expect(close).toHaveText('');
  const box = await close.boundingBox();
  expect(Math.round(box!.width)).toBe(50);
});

test('with no title, the ✕ merges into the month-nav row and stays on top', async ({ page }) => {
  await loadFixture(page, 'presentation');
  const host = page.locator('#picker'); // no fullscreen-title
  await host.waitFor();
  await host.evaluate(el => (el as any).open());
  await expect(host.locator('.drp__picker')).toHaveClass(/drp__picker--fullscreen/);

  const state = await host.evaluate(el => {
    const sr = el.shadowRoot!;
    const close = sr.querySelector('.drp__fullscreen-close') as HTMLElement;
    const b = close.getBoundingClientRect();
    // Topmost element at the ✕ centre must be the ✕ itself (not the sticky header).
    const topClass = (sr.elementsFromPoint(b.left + b.width / 2, b.top + b.height / 2)[0] as HTMLElement)?.className;
    return { merged: !!sr.querySelector('.drp__picker--fs-merged-header'), clickable: topClass?.includes('drp__fullscreen-close') };
  });
  expect(state.merged).toBe(true);      // no own row
  expect(state.clickable).toBe(true);   // ✕ paints above the month header
});

test('show-fullscreen-input: the trigger input relocates into the header (numeric keypad) and restores on close', async ({ page }) => {
  await loadFixture(page, 'presentation');
  const host = page.locator('#picker');
  await host.waitFor();

  const opened = await host.evaluate(el => {
    el.setAttribute('show-fullscreen-input', '');
    (el as any).open();
    const sr = el.shadowRoot!;
    const input = sr.querySelector('input') as HTMLInputElement;
    const header = sr.querySelector('.drp__fullscreen-header');
    return {
      inHeader: !!input && header?.contains(input),
      inputMode: input?.getAttribute('inputmode'),
      hasClass: input?.classList.contains('drp__fullscreen-input'),
      merged: !!sr.querySelector('.drp__picker--fs-merged-header'),
    };
  });
  expect(opened.inHeader).toBe(true);       // relocated into the header
  expect(opened.inputMode).toBe('numeric'); // digits keypad on phones
  expect(opened.hasClass).toBe(true);
  expect(opened.merged).toBe(false);        // input takes the header row → not merged

  const restored = await host.evaluate(el => {
    const sr = el.shadowRoot!;
    (sr.querySelector('.drp__fullscreen-close') as HTMLElement)?.click();
    const input = sr.querySelector('input') as HTMLInputElement;
    // The input lives inside its .drp__input-wrapper; relocation moves the whole
    // wrapper (so the inline ✕ clear travels), so "home" is the wrapper back at the
    // shadow-root top level.
    const wrapper = input?.closest('.drp__input-wrapper');
    return {
      backHome: !!wrapper && wrapper.parentNode === sr, // wrapper top-level again, not in header
      noInputMode: input?.getAttribute('inputmode'),
      noClass: input?.classList.contains('drp__fullscreen-input'),
    };
  });
  expect(restored.backHome).toBe(true);
  expect(restored.noInputMode).toBeNull();
  expect(restored.noClass).toBe(false);
});

test('keyboard-off default: the input is not focused when the sheet opens', async ({ page }) => {
  await loadFixture(page, 'presentation');
  const host = page.locator('#picker');
  await host.waitFor();
  await host.evaluate(el => (el as any).open());
  const inputIsActive = await host.evaluate(el =>
    el.shadowRoot?.activeElement === el.shadowRoot?.querySelector('input'));
  expect(inputIsActive).toBe(false);
});

// The sheet is modal (the page behind is inert), so the input autofocus focuses moves into the
// sheet header (as show-fullscreen-input does) and goes back home on close.
test('fullscreen-autofocus: the input moves into the header and is focused when the sheet opens', async ({ page }) => {
  await loadFixture(page, 'presentation');
  const host = page.locator('#picker');
  await host.waitFor();
  await host.evaluate(async (el: any) => { el.setAttribute('fullscreen-autofocus', ''); await el.whenSettled(); el.open(); });
  await expect(host.locator('.drp__picker')).toHaveClass(/drp__picker--fullscreen/);
  await expect(host.locator('.drp__fullscreen-header input')).toHaveCount(1);
  await expect.poll(() => host.evaluate(el =>
    el.shadowRoot?.activeElement === el.shadowRoot?.querySelector('input'))).toBe(true);
  await host.evaluate(el => (el as any).close());
  await expect(host.locator('.drp__fullscreen-header')).toHaveCount(0);
  await expect(host.locator('.drp__picker input')).toHaveCount(0);
});

// Q2 / Q8: the sheet is core's .km-sheet frame run as a core modal session — the page behind is
// inert, Tab stays in the sheet, Escape closes it and a keyboard open hands focus back to the input.
test('the sheet is modal: .km-sheet frame, page inert, Tab stays inside, Escape closes, focus returns', async ({ page }) => {
  await loadFixture(page, 'presentation');
  const host = page.locator('#picker');
  await host.waitFor();
  await host.locator('input').focus(); // a keyboard / focus open
  const cal = host.locator('.drp__picker');
  await expect(cal).toHaveClass(/drp__picker--fullscreen/);
  await expect(cal).toHaveClass(/km-sheet/);
  await expect(cal).toHaveAttribute('aria-modal', 'true');
  await waitForAnimations(cal); // the .km-sheet enter animation (translateY) settles
  const box = await cal.boundingBox();
  const vp = page.viewportSize()!;
  expect(Math.round(box!.x)).toBe(0);
  expect(Math.round(box!.y)).toBe(0);
  expect(Math.round(box!.width)).toBe(vp.width);
  expect(Math.round(box!.height)).toBe(vp.height);
  expect(await page.locator('h1').evaluate(el => el.closest('[inert]') !== null)).toBe(true);

  const focusInSheet = () => host.evaluate(el => {
    const a = el.shadowRoot!.activeElement;
    return !!a && !!el.shadowRoot!.querySelector('.drp__picker')!.contains(a);
  });
  expect(await focusInSheet()).toBe(true);
  for (let i = 0; i < 15; i++) await page.keyboard.press('Tab');
  expect(await focusInSheet()).toBe(true);
  for (let i = 0; i < 5; i++) await page.keyboard.press('Shift+Tab');
  expect(await focusInSheet()).toBe(true);

  await page.keyboard.press('Escape');
  await expect(cal).not.toHaveClass(/drp__picker--visible/);
  await expect(cal).not.toHaveClass(/km-sheet/);
  expect(await page.locator('h1').evaluate(el => el.closest('[inert]') !== null)).toBe(false);
  expect(await host.evaluate(el => el.shadowRoot!.activeElement?.tagName)).toBe('INPUT');
});

test('the tokens live on :host only; the sheet rescales --drp-rem on the host, never on <html>', async ({ page }) => {
  await loadFixture(page, 'presentation');
  const host = page.locator('#picker');
  await host.waitFor();
  const read = () => host.evaluate(el => ({
    hostRem: getComputedStyle(el).getPropertyValue('--drp-rem').trim(),
    hostAttr: el.hasAttribute('data-drp-fullscreen'),
    rootRem: getComputedStyle(document.documentElement).getPropertyValue('--drp-rem').trim(),
    rootAttr: document.documentElement.hasAttribute('data-drp-fullscreen'),
  }));
  const fsRem = await host.evaluate(el => getComputedStyle(el).getPropertyValue('--drp-fullscreen-rem').trim());
  expect(await read()).toEqual({ hostRem: '10px', hostAttr: false, rootRem: '', rootAttr: false });
  await host.evaluate(el => (el as any).open());
  await expect(host.locator('.drp__picker')).toHaveClass(/km-sheet/);
  expect(await read()).toEqual({ hostRem: fsRem, hostAttr: true, rootRem: '', rootAttr: false });
  await host.evaluate(el => (el as any).close());
  await expect(host.locator('.drp__picker')).not.toHaveClass(/km-sheet/);
  expect(await read()).toEqual({ hostRem: '10px', hostAttr: false, rootRem: '', rootAttr: false });
});

test('the .km-sheet frame takes the documented --drp-fullscreen-bg / -text-color / --drp-z-index-fullscreen', async ({ page }) => {
  await loadFixture(page, 'presentation');
  const host = page.locator('#picker');
  await host.waitFor();
  await host.evaluate(el => {
    (el as HTMLElement).style.setProperty('--drp-fullscreen-bg', 'rgb(1, 2, 3)');
    (el as HTMLElement).style.setProperty('--drp-fullscreen-text-color', 'rgb(4, 5, 6)');
    (el as HTMLElement).style.setProperty('--drp-z-index-fullscreen', '7123');
    (el as any).open();
  });
  const cal = host.locator('.drp__picker');
  await expect(cal).toHaveClass(/km-sheet/);
  const css = await cal.evaluate(el => {
    const cs = getComputedStyle(el);
    return { bg: cs.backgroundColor, color: cs.color, z: cs.zIndex, radius: cs.borderTopLeftRadius, shadow: cs.boxShadow };
  });
  expect(css).toEqual({ bg: 'rgb(1, 2, 3)', color: 'rgb(4, 5, 6)', z: '7123', radius: '0px', shadow: 'none' });
});

// Q3: opening the modal sheet closes the page's open overlays (another picker's floating calendar).
test('opening the sheet closes an open floating calendar on the page', async ({ page }) => {
  await loadFixture(page, 'presentation');
  const low = page.locator('#low');
  const host = page.locator('#picker');
  await host.waitFor();
  await low.evaluate(async (el: any) => { el.setAttribute('presentation', 'floating'); await el.whenSettled(); el.open(); });
  await expect(low.locator('.drp__picker')).toHaveClass(/drp__picker--visible/);
  await host.evaluate(el => (el as any).open());
  await expect(host.locator('.drp__picker')).toHaveClass(/drp__picker--fullscreen/);
  await expect(low.locator('.drp__picker')).not.toHaveClass(/drp__picker--visible/);
});

test('responsive map: the device axis beats the breakpoint axis on a phone', async ({ page }) => {
  await loadFixture(page, 'presentation');
  const host = page.locator('#picker');
  await host.waitFor();
  const r = await host.evaluate(async (el: any) => {
    el.responsive = { breakpoint: { mobile: { presentation: 'fullscreen' } }, device: { mobile: { presentation: 'modal' } } };
    await el.whenSettled();
    el.open();
    return { presentation: el.presentation, cls: el.shadowRoot?.querySelector('.drp__picker')?.className ?? '' };
  });
  expect(r.presentation).toBe('modal');
  expect(r.cls).toContain('drp__picker--modal');
  expect(r.cls).not.toContain('drp__picker--fullscreen');
});

// Regression (core claimBackEntry, rulebook C-RO-15): the sheet's Back entry was pushed while
// the page was scroll-locked (window scroll 0), so closing it — ✕ or Back — jumped the page to
// the top once the history entry was given back / popped.
test('closing the sheet (✕, then Back) keeps the page scrolled where it was', async ({ page }) => {
  await loadFixture(page, 'presentation');
  const host = page.locator('#picker');
  await host.waitFor();
  await page.evaluate(() => {
    const spacer = document.createElement('div');
    spacer.style.height = '1500px';
    document.body.prepend(spacer);
    document.body.style.minHeight = '4000px';
  });
  await host.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const scrollY = () => page.evaluate(() => Math.round(window.scrollY));
  const before = await scrollY();
  expect(before).toBeGreaterThan(1000);
  const scrollRestoration = await page.evaluate(() => history.scrollRestoration);

  await host.evaluate(el => (el as any).open());
  await expect(host.locator('.drp__picker')).toHaveClass(/drp__picker--fullscreen/);
  await host.evaluate(el => (el.shadowRoot?.querySelector('.drp__fullscreen-close') as HTMLElement)?.click());
  await expect(host.locator('.drp__picker')).not.toHaveClass(/drp__picker--visible/);
  await expectBackEntryReleased(page, scrollRestoration); // the deferred history.back() and its traversal
  expect(await scrollY()).toBe(before);

  await host.evaluate(el => (el as any).open());
  await expect(host.locator('.drp__picker')).toHaveClass(/drp__picker--fullscreen/);
  await page.evaluate(() => history.back());
  await expect(host.locator('.drp__picker')).not.toHaveClass(/drp__picker--visible/);
  await expectBackEntryReleased(page, scrollRestoration);
  expect(await scrollY()).toBe(before);
});
