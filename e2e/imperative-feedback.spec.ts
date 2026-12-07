import { test, expect, Page, Locator, pickerById, calendarOf, loadFixture, getRecordedCalls, attachEventRecorder, getRecordedEvents, expectUnchanged } from './fixtures';

/**
 * v2.0.0 symmetric feedback API — the summary/loader/message imperative methods
 * that previously had no coverage (summary + loader had no public writer at all).
 *
 * Fixture: test/imperative-feedback.html — one inline range picker (#feedback),
 * so .drp__picker and .drp__summary are always rendered (.drp__message only while a message
 * shows — core createMessage).
 */

const PAGE = 'imperative-feedback';

function summaryOf(p: Locator) { return p.locator('.drp__summary'); }
function messageOf(p: Locator) { return p.locator('.drp__message'); }
function enabledDays(p: Locator) {
    return p.locator('.drp__day:not(.drp__day--disabled):not(.drp__day--other-month)');
}

test.beforeEach(async ({ page }) => {
    await loadFixture(page, PAGE);
    await expect(calendarOf(pickerById(page, 'feedback'))).toBeVisible();
});

// =============================================================================
// showSummary / hideSummary / refreshSummary
// =============================================================================

test('showSummary writes custom HTML into the summary block and makes it visible', async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await p.evaluate((el: any) => el.showSummary('<span class="mine">€420</span>'));

    await expect(summaryOf(p)).toHaveClass(/drp__summary--visible/);
    await expect(summaryOf(p).locator('.mine')).toHaveText('€420');
});

test('summary override survives a re-render (refreshSummary) until a selection commits', async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await p.evaluate((el: any) => el.showSummary('<span class="mine">PINNED</span>'));

    // A plain re-derive must NOT clobber the override.
    await p.evaluate((el: any) => el.refreshSummary());
    await expect(summaryOf(p).locator('.mine')).toHaveText('PINNED');

    // Committing a real range clears the override → summary re-derives to days/nights.
    await enabledDays(p).nth(3).click();
    await enabledDays(p).nth(8).click();

    await expect(summaryOf(p).locator('.mine')).toHaveCount(0);
    await expect(summaryOf(p)).toContainText(/day/i);
});

test('hideSummary drops the override and re-derives from the current selection', async ({ page }) => {
    const p = pickerById(page, 'feedback');

    // Commit a range first so there IS something to re-derive to.
    await enabledDays(p).nth(3).click();
    await enabledDays(p).nth(8).click();
    await expect(summaryOf(p)).toContainText(/day/i);

    // Pin custom content, then drop it.
    await p.evaluate((el: any) => el.showSummary('<span class="mine">X</span>'));
    await expect(summaryOf(p).locator('.mine')).toHaveText('X');

    await p.evaluate((el: any) => el.hideSummary());
    await expect(summaryOf(p).locator('.mine')).toHaveCount(0);
    await expect(summaryOf(p)).toContainText(/day/i);
});

// =============================================================================
// showLoader / hideLoader (scoped)
// =============================================================================

test("showLoader() mounts the full-calendar overlay; hideLoader() removes it", async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await p.evaluate((el: any) => el.showLoader());
    await expect(calendarOf(p).locator('.drp__loader-overlay')).toHaveCount(1);
    await expect(calendarOf(p).locator('.drp__loader-overlay .drp__loader')).toHaveCount(1);

    await p.evaluate((el: any) => el.hideLoader());
    await expect(calendarOf(p).locator('.drp__loader-overlay')).toHaveCount(0);
});

test("showLoader('summary') renders an in-block spinner + --loading; hideLoader clears it", async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await p.evaluate((el: any) => el.showLoader('summary'));
    await expect(summaryOf(p)).toHaveClass(/drp__summary--loading/);
    await expect(summaryOf(p)).toHaveClass(/drp__summary--visible/); // forced visible for the spinner
    await expect(summaryOf(p).locator('.drp__inline-loader')).toHaveCount(1);

    await p.evaluate((el: any) => el.hideLoader('summary'));
    await expect(summaryOf(p)).not.toHaveClass(/drp__summary--loading/);
    await expect(summaryOf(p).locator('.drp__inline-loader')).toHaveCount(0);
});

test("showLoader('message') with no message shown brings its own (no close button) and takes it away again", async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await expect(messageOf(p)).toHaveCount(0);
    await p.evaluate((el: any) => el.showLoader('message'));
    await expect(messageOf(p)).toHaveClass(/drp__message--loading/);
    await expect(messageOf(p).locator('.drp__message-text .drp__inline-loader')).toHaveCount(1);
    await expect(messageOf(p).locator('.drp__message-close')).toHaveCount(0);
    // The spinner has room (the empty message keeps a close-button height).
    expect((await messageOf(p).boundingBox())!.height).toBeGreaterThan(20);

    await p.evaluate((el: any) => el.hideLoader('message'));
    await expect(messageOf(p)).toHaveCount(0);
});

test("showLoader('message') over a shown message spins inside it; hideLoader keeps the message", async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await p.evaluate((el: any) => el.showMessage('Checking prices', { variant: 'info' }));
    await p.evaluate((el: any) => el.showLoader('message'));
    await expect(messageOf(p)).toHaveClass(/drp__message--loading/);
    await expect(messageOf(p).locator('.drp__message-text .drp__inline-loader')).toHaveCount(1);
    await expect(messageOf(p).locator('.drp__message-text')).toHaveCSS('visibility', 'hidden');

    await p.evaluate((el: any) => el.hideLoader('message'));
    await expect(messageOf(p)).not.toHaveClass(/drp__message--loading/);
    await expect(messageOf(p).locator('.drp__inline-loader')).toHaveCount(0);
    await expect(messageOf(p).locator('.drp__message-text')).toHaveText('Checking prices');
});

test("a showMessage while the message loader spins replaces it; the next showLoader('message') starts clean", async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await p.evaluate((el: any) => el.showLoader('message'));
    await p.evaluate((el: any) => el.showMessage('Done', { variant: 'success' }));
    await expect(messageOf(p)).toHaveCount(1);
    await expect(messageOf(p)).not.toHaveClass(/drp__message--loading/);
    await expect(messageOf(p).locator('.drp__message-text')).toHaveText('Done');

    await p.evaluate((el: any) => el.showLoader('message'));
    await expect(messageOf(p).locator('.drp__inline-loader')).toHaveCount(1);
    await p.evaluate((el: any) => el.hideLoader('message'));
    await expect(messageOf(p).locator('.drp__message-text')).toHaveText('Done');
});

test("summary loader added in a change handler survives the commit re-render", async ({ page }) => {
    const p = pickerById(page, 'feedback');

    // Real-world recipe: change fires BEFORE commitSelection()'s updateSummary()
    // re-render. A naive appendChild would be wiped by that re-render — the loader must
    // persist through derivation exactly like a showSummary() override does.
    await p.evaluate((el: any) => {
        el.addEventListener('change', (e: any) => {
            if (e.detail.dateRange) el.showLoader('summary');
        });
    });

    await enabledDays(p).nth(3).click();
    await enabledDays(p).nth(8).click();

    // After the range commit re-derived the summary, the spinner is still there.
    await expect(summaryOf(p)).toHaveClass(/drp__summary--loading/);
    await expect(summaryOf(p).locator('.drp__inline-loader')).toHaveCount(1);

    // And a further explicit re-derive (refreshSummary) keeps it.
    await p.evaluate((el: any) => el.refreshSummary());
    await expect(summaryOf(p).locator('.drp__inline-loader')).toHaveCount(1);
});

test("showLoader('summary') / hideLoader('summary') show then hide the in-block spinner", async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await p.evaluate((el: any) => el.showLoader('summary'));
    await expect(summaryOf(p).locator('.drp__inline-loader')).toHaveCount(1);

    await p.evaluate((el: any) => el.hideLoader('summary'));
    await expect(summaryOf(p).locator('.drp__inline-loader')).toHaveCount(0);
});

test('showLoader() is single-instance per target — a second call does not stack overlays', async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await p.evaluate((el: any) => { el.showLoader(); el.showLoader(); });
    await expect(calendarOf(p).locator('.drp__loader-overlay')).toHaveCount(1);

    // A single hideLoader removes the one overlay.
    await p.evaluate((el: any) => el.hideLoader());
    await expect(calendarOf(p).locator('.drp__loader-overlay')).toHaveCount(0);
});

// =============================================================================
// Shared loader (core renderLoader): default look, a11y, page + instance hooks
// =============================================================================

test('the default loader is the contract .drp__loader; the container is role=status + the ariaLabels.loading label', async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await p.evaluate((el: any) => el.showLoader('summary'));
    const container = summaryOf(p).locator('.drp__inline-loader');
    await expect(container).toHaveAttribute('role', 'status');
    await expect(container).toHaveAttribute('aria-label', 'Loading…');
    const spin = container.locator('.drp__loader');
    await expect(spin).toHaveCount(1);
    await expect(spin).toHaveAttribute('aria-hidden', 'true');
    const style = await spin.evaluate((s) => {
        const cs = getComputedStyle(s);
        return { name: cs.animationName, mask: cs.maskImage || (cs as any).webkitMaskImage, w: cs.width };
    });
    expect(style.name).toBe('drp-loader-spin');
    expect(style.mask).toContain('data:image/svg+xml');
    expect(parseFloat(style.w)).toBeGreaterThan(0);

    // ariaLabels.loading localizes the accessible label
    await p.evaluate((el: any) => { el.hideLoader('summary'); el.labels = { 'ariaLabels.loading': 'Lädt…' }; });
    await p.evaluate(async (el: any) => { await el.whenSettled(); el.showLoader(); });
    await expect(calendarOf(p).locator('.drp__loader-overlay')).toHaveAttribute('aria-label', 'Lädt…');
});

test('window.components.renderLoadingCallback replaces the default loader', async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await page.evaluate(() => {
        (window as any).components.renderLoadingCallback = ({ component, context, containerElement, label }: any) => {
            containerElement.innerHTML = `<i class="page-dots" data-component="${component}" data-context="${context}" data-label="${label}"></i>`;
        };
    });
    await p.evaluate((el: any) => el.showLoader('summary'));
    const dots = summaryOf(p).locator('.drp__inline-loader .page-dots');
    await expect(dots).toHaveCount(1);
    await expect(dots).toHaveAttribute('data-component', 'web-daterangepicker');
    await expect(dots).toHaveAttribute('data-context', 'summary');
    await expect(dots).toHaveAttribute('data-label', 'Loading…');
    await expect(summaryOf(p).locator('.drp__loader')).toHaveCount(0);
    await expect(summaryOf(p).locator('.drp__inline-loader')).toHaveAttribute('role', 'status');
});

test('the instance renderLoadingCallback beats the page hook; hideLoader runs its cleanup and removes it', async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await page.evaluate(() => {
        (window as any).components.renderLoadingCallback = ({ containerElement }: any) => {
            containerElement.innerHTML = '<i class="page-dots"></i>';
        };
    });
    await p.evaluate(async (el: any) => {
        const { createCallRecorder } = (window as any).fixture.kit;
        el.renderLoadingCallback = ({ context, containerElement }: any) => {
            const b = document.createElement('b');
            b.className = 'own-loader';
            b.dataset.context = context;
            containerElement.appendChild(b);
            return createCallRecorder('loaderCleanup');
        };
        await el.whenSettled();
        el.showLoader();
    });
    const overlay = calendarOf(p).locator('.drp__loader-overlay');
    await expect(overlay.locator('.own-loader')).toHaveAttribute('data-context', 'calendar');
    await expect(overlay.locator('.page-dots')).toHaveCount(0);
    await expect(overlay.locator('.drp__loader')).toHaveCount(0);

    await p.evaluate((el: any) => el.hideLoader());
    await expect(calendarOf(p).locator('.drp__loader-overlay')).toHaveCount(0);
    await expect(calendarOf(p).locator('.own-loader')).toHaveCount(0);
    expect(await getRecordedCalls(page, 'loaderCleanup')).toHaveLength(1);
});

// =============================================================================
// showMessage (core createMessage): string = text, element = rich, the close button, actions
// =============================================================================

test('showMessage: a string is plain text (markup shown literally); no variant = info', async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await p.evaluate((el: any) => el.showMessage('<span class="msg">hi</span>'));
    await expect(messageOf(p)).toHaveClass(/drp__message--visible/);
    await expect(messageOf(p)).toHaveClass(/drp__message--info/);
    await expect(messageOf(p).locator('.msg')).toHaveCount(0);
    await expect(messageOf(p).locator('.drp__message-text')).toHaveText('<span class="msg">hi</span>');
});

test('showMessage: an HTMLElement is rich content', async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await p.evaluate((el: any) => {
        const content = document.createElement('span');
        content.innerHTML = '<b class="msg">3</b> nights';
        el.showMessage(content, { variant: 'success' });
    });
    await expect(messageOf(p).locator('b.msg')).toHaveText('3');
    await expect(messageOf(p).locator('.drp__message-text')).toHaveText('3 nights');
});

test('the close button closes the message; its label is ariaLabels.close', async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await p.evaluate((el: any) => el.showMessage('Typed', { variant: 'info' }));
    const close = messageOf(p).locator('.drp__message-close');
    await expect(close).toHaveAttribute('aria-label', 'Close');
    await close.click();
    await expect(messageOf(p)).toHaveCount(0);
});

test('isDismissible: false renders no close button (hideMessage still hides it)', async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await p.evaluate((el: any) => el.showMessage('Saving', { variant: 'info', isDismissible: false }));
    await expect(messageOf(p)).toHaveCount(1);
    await expect(messageOf(p).locator('.drp__message-close')).toHaveCount(0);
    await p.evaluate((el: any) => el.hideMessage());
    await expect(messageOf(p)).toHaveCount(0);
});

test('an actions button fires the action event (source "message", the item) and hides the message', async ({ page }) => {
    const p = pickerById(page, 'feedback');
    await attachEventRecorder(p, ['action'], { mapDetail: (d: any) => ({ action: d.action, id: d.id, source: d.source, text: d.item?.text }) });

    await p.evaluate((el: any) => el.showMessage('Keep this range?', {
        variant: 'warning',
        actions: [{ id: 'keep', text: 'Yes' }, { id: 'drop', text: 'No', isDanger: true }],
    }));
    const buttons = messageOf(p).locator('.drp__message-actions .drp__message-action');
    await expect(buttons).toHaveText(['Yes', 'No']);
    await expect(buttons.nth(1)).toHaveClass(/drp__message-action--danger/);

    await buttons.first().click();
    await expect(messageOf(p)).toHaveCount(0);
    const events = await expectUnchanged(() => getRecordedEvents<any>(page, 'action'));
    expect(events.map((event) => event.detail)).toEqual([{ action: 'custom', id: 'keep', source: 'message', text: 'Yes' }]);
});

// Screen readers hear the message (core announce(), the page-wide live region): the text,
// not the HTML; a danger message assertively.
test('showMessage is announced: the text through the polite region, danger through the assertive one', async ({ page }) => {
    const p = pickerById(page, 'feedback');

    await p.evaluate((el: any) => {
        const content = document.createElement('span');
        content.innerHTML = '<b>3</b> nights selected';
        el.showMessage(content, { variant: 'info' });
    });
    await expect(page.locator('[data-km-announcer="polite"]')).toHaveText('3 nights selected');

    await p.evaluate((el: any) => el.showMessage('Invalid range', { variant: 'danger' }));
    await expect(page.locator('[data-km-announcer="assertive"]')).toHaveText('Invalid range');
});
