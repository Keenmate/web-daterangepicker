import {
    test, expect, Locator, pickerById, calendarOf, loadFixture, expectUnchanged,
    attachEventRecorder, attachCallRecorder, getRecordedEvents, getRecordedCalls, getRecordedTimeline,
} from './fixtures';
import type { Page, RecordedTimelineEntry } from './fixtures';

/**
 * The core interaction model (web-components-core `/actions`, SPEC §12.5 / §12.12):
 *   - action-item callbacks receive the picker context { controller, element, presentation… }
 *   - one `action` event (+ `onAction`) for every activation, built-in or custom,
 *     in the order beforeActionCallback → onClick → built-in → action
 *   - `on*` twins receive the detail; `controller` / `element` are non-enumerable
 *   - HTML-authored triggers (`data-action="custom" data-id`) in showMessage content
 *
 * Fixture: test/context-callbacks.html.
 */

const PAGE = 'context-callbacks';

/** The recorded steps in order: a call by its name, an event as "<name> event". */
async function steps(page: Page): Promise<string[]> {
    return (await getRecordedTimeline(page)).map((entry) => (entry.kind === 'call' ? entry.name : `${entry.name} event`));
}

/** What a step recorded: a call's first argument, an event's (mapped) detail. */
function getRecordedValue(entry: RecordedTimelineEntry): any {
    return entry.kind === 'call' ? entry.args[0] : entry.detail;
}

function buttonByText(p: Locator, text: string) {
    return p.locator('.drp__button', { hasText: text });
}

test.beforeEach(async ({ page }) => {
    await loadFixture(page, PAGE);
    await expect(calendarOf(pickerById(page, 'ctx-actions'))).toBeVisible();
});

// =============================================================================
// Action items — render-time callbacks get the picker context
// =============================================================================

test('getTextCallback receives controller + element', async ({ page }) => {
    const p = pickerById(page, 'ctx-actions');
    await expect(buttonByText(p, 'HASCTX')).toHaveCount(1);
    await expect(buttonByText(p, 'NOCTX')).toHaveCount(0);
});

test('getClassCallback receives the presentation flags', async ({ page }) => {
    const p = pickerById(page, 'ctx-actions');
    await expect(buttonByText(p, 'HASCTX')).toHaveClass(/ctxclass-floating/);
});

test('getIsVisibleCallback / getIsDisabledCallback / getIsToggledCallback', async ({ page }) => {
    const p = pickerById(page, 'ctx-actions');
    await expect(buttonByText(p, 'HIDDEN')).toHaveCount(0);
    await expect(buttonByText(p, 'DISABLED')).toBeDisabled();
    await expect(buttonByText(p, 'ACTIVE')).toHaveAttribute('aria-pressed', 'true');
    await expect(buttonByText(p, 'ACTIVE')).toHaveClass(/drp__button--toggled/);
});

test('custom items render data-action="custom" + data-id; string shorthand renders a built-in', async ({ page }) => {
    const p = pickerById(page, 'ctx-actions');
    await expect(p.locator('.drp__button[data-action="custom"][data-id="ctx"]')).toHaveCount(1);
    await expect(p.locator('.drp__button[data-action="today"]')).toHaveText('Today');
});

test('onClick receives the action detail (action, id, source)', async ({ page }) => {
    const p = pickerById(page, 'ctx-actions');
    await buttonByText(p, 'HASCTX').click();
    const msg = p.locator('.drp__message');
    await expect(msg).toHaveClass(/drp__message--visible/);
    await expect(msg).toContainText('act:custom:ctx:action-buttons');
});

test('each custom button gets its OWN tooltip (not the first custom one)', async ({ page }) => {
    const p = pickerById(page, 'ctx-actions');
    await buttonByText(p, 'SECOND').hover();
    await expect(p.locator('.drp__tooltip--visible')).toContainText('tip-second', { timeout: 2000 });
});

// =============================================================================
// action event — order, detail, built-ins, veto
// =============================================================================

test('order: beforeActionCallback → onClick → built-in → onAction → action event; one detail per side of emit()', async ({ page }) => {
    const p = pickerById(page, 'ctx-events');
    await p.evaluate(async (el: any) => {
        const { createCallRecorder, attachEventRecorder } = (window as any).fixture.kit;
        // Every detail object gets a number the first time it is seen: the same number = the same object.
        const detailIds = new WeakMap<object, number>();
        let detailCount = 0;
        const getDetailId = (d: object) => {
            if (!detailIds.has(d)) detailIds.set(d, ++detailCount);
            return detailIds.get(d);
        };
        const isSelected = () => !!el.controller.selectedDate;
        el.beforeActionCallback = createCallRecorder('beforeActionCallback', undefined, {
            mapArgs: (d: any) => [{
                detailId: getDetailId(d),
                action: d.action,
                source: d.source,
                hasController: typeof d.controller?.selectToday === 'function',
                elementIsHost: d.element === el,
                keys: Object.keys(d).sort(),
            }],
        });
        el.onAction = createCallRecorder('onAction', undefined, { mapArgs: (d: any) => [{ detailId: getDetailId(d), isSelected: isSelected() }] });
        attachEventRecorder(el, ['action'], { mapDetail: (d: any) => ({ detailId: getDetailId(d), isSelected: isSelected() }) });
        el.actionButtons = [{ action: 'today', onClick: createCallRecorder('onClick', undefined, { mapArgs: (d: any) => [{ detailId: getDetailId(d) }] }) }];
        await el.whenSettled();
        el.shadowRoot.querySelector('.drp__button[data-action="today"]').click();
    });
    await expect.poll(() => steps(page)).toEqual(['beforeActionCallback', 'onClick', 'onAction', 'action event']);
    const [before, onClick, onAction, event] = (await getRecordedTimeline(page)).map(getRecordedValue);
    // The built-in (selectToday) runs BEFORE the event — onAction / the listener see the selection.
    expect(onAction.isSelected).toBe(true);
    expect(event.isSelected).toBe(true);
    expect(await p.evaluate((el: any) => !!el.controller.selectedDate)).toBe(true);
    // Core emit() shallow-copies a plain-object detail (core rc18, I-03): the
    // before-hook and onClick share one object, the twin and the event the copy.
    expect([before.detailId, onClick.detailId, onAction.detailId, event.detailId]).toEqual([1, 1, 2, 2]);
    expect(before.action).toBe('today');
    expect(before.source).toBe('action-buttons');
    expect(before.hasController).toBe(true);
    expect(before.elementIsHost).toBe(true);
    // controller / element are non-enumerable — invisible to Object.keys / JSON.
    expect(before.keys).not.toContain('controller');
    expect(before.keys).not.toContain('element');
    expect(before.keys).toEqual(expect.arrayContaining(['action', 'item', 'source', 'dataset', 'presentation']));
});

test('beforeActionCallback returning false (async) cancels onClick, the event and the built-in', async ({ page }) => {
    const p = pickerById(page, 'ctx-events');
    await p.evaluate(async (el: any) => {
        const { createCallRecorder, attachEventRecorder } = (window as any).fixture.kit;
        el.beforeActionCallback = createCallRecorder('beforeActionCallback', async () => false, { mapArgs: () => [] });
        attachEventRecorder(el, ['action'], { mapDetail: () => null });
        el.actionButtons = [{ action: 'today', onClick: createCallRecorder('onClick', undefined, { mapArgs: () => [] }) }];
        await el.whenSettled();
        el.shadowRoot.querySelector('.drp__button[data-action="today"]').click();
    });
    // The hook ran; once its `false` resolved nothing else follows and nothing gets selected.
    const state = await expectUnchanged(async () => ({
        steps: await steps(page),
        isSelected: await p.evaluate((el: any) => !!el.controller.selectedDate),
    }));
    expect(state).toEqual({ steps: ['beforeActionCallback'], isSelected: false });
});

test('element content in showMessage: data-action="custom" data-id fires action with source "message" and dataset', async ({ page }) => {
    const p = pickerById(page, 'ctx-events');
    await attachEventRecorder(p, ['action']);
    await p.evaluate((el: any) => {
        const content = document.createElement('span');
        content.innerHTML = '<button data-action="custom" data-id="go" data-start-date="2026-06-01" data-reason="cheap">go</button>';
        el.controller.showMessage(content);
        el.shadowRoot.querySelector('.drp__message [data-action="custom"]').click();
    });
    await expect.poll(async () => (await getRecordedEvents(page, 'action')).length).toBeGreaterThan(0);
    const cap = (await expectUnchanged(() => getRecordedEvents<any>(page, 'action'))).map((event) => event.detail);
    expect(cap.length).toBe(1);
    expect(cap[0].action).toBe('custom');
    expect(cap[0].id).toBe('go');
    expect(cap[0].source).toBe('message');
    // Other data-* arrive camelCased under dataset; data-action / data-id are not repeated there.
    expect(cap[0].dataset).toEqual({ startDate: '2026-06-01', reason: 'cheap' });
});

test('internal controls (nav arrows) do not fire the action event', async ({ page }) => {
    const p = pickerById(page, 'ctx-events');
    await attachEventRecorder(p, ['action', 'month-change'], { mapDetail: () => null });
    await p.evaluate((el: any) => el.shadowRoot.querySelector('.drp__nav--next').click());
    // The navigation itself is done (month-change) — and no action event came with it.
    await expect.poll(async () => (await getRecordedEvents(page, 'month-change')).length).toBe(1);
    expect(await expectUnchanged(() => getRecordedEvents(page, 'action'))).toEqual([]);
});

// =============================================================================
// change / month-change — twins get the detail
// =============================================================================

test('onChange receives the detail (same object as the change event), not the CustomEvent', async ({ page }) => {
    const p = pickerById(page, 'ctx-events');
    await p.evaluate((el: any) => {
        const { createCallRecorder, attachEventRecorder } = (window as any).fixture.kit;
        // The detail object gets a number the first time it is seen: the same number = the same object.
        const detailIds = new WeakMap<object, number>();
        let detailCount = 0;
        const getDetailId = (d: object) => {
            if (!detailIds.has(d)) detailIds.set(d, ++detailCount);
            return detailIds.get(d);
        };
        el.onChange = createCallRecorder('onChange', undefined, {
            mapArgs: (d: any) => [{
                detailId: getDetailId(d),
                isEvent: d instanceof Event,
                hasDate: d.date instanceof Date,
                hasController: typeof d.controller?.commit === 'function' && 'selectedDate' in d.controller,
            }],
        });
        attachEventRecorder(el, ['change'], { mapDetail: (d: any) => ({ detailId: getDetailId(d) }) });
        el.shadowRoot.querySelector('.drp__day[data-date="2026-06-10"]').click();
    });
    await expect.poll(() => steps(page)).toEqual(['onChange', 'change event']);
    const [twin, event] = await getRecordedTimeline(page);
    expect(getRecordedValue(twin)).toEqual({ detailId: 1, isEvent: false, hasDate: true, hasController: true });
    expect(getRecordedValue(event)).toEqual({ detailId: 1 });
    expect(event.kind === 'event' && event.bubbles).toBe(true);
    expect(event.kind === 'event' && event.composed).toBe(false);
});

test('month-change fires after navigation with the visible months', async ({ page }) => {
    const p = pickerById(page, 'ctx-events');
    await attachCallRecorder(p, 'onMonthChange');
    await p.evaluate((el: any) => el.shadowRoot.querySelector('.drp__nav--next').click());
    await expect.poll(async () => (await getRecordedCalls(page, 'onMonthChange')).length).toBe(1);
    const [call] = await getRecordedCalls(page, 'onMonthChange');
    expect(call.args[0]).toMatchObject({ monthIndex: 0, year: 2026, month: 6, visibleMonths: [{ year: 2026, month: 6 }] });
});

test('beforeSelectCallback returning null clears the selection', async ({ page }) => {
    const p = pickerById(page, 'ctx-clear');
    const getSelection = () => p.evaluate((el: any) => [el.controller.selectedStartDate?.getDate() ?? null, el.controller.selectedEndDate, el.controller.selectedRanges.length]);
    await p.evaluate(async (el: any) => {
        const { createCallRecorder } = (window as any).fixture.kit;
        // The callback answers when the test calls fixture.answerBeforeSelect(value) — so the
        // selection is seen before (the picked start) and after the `null`.
        el.beforeSelectCallback = createCallRecorder(
            'beforeSelectCallback',
            () => new Promise((resolve) => { (window as any).fixture.answerBeforeSelect = resolve; }),
            { mapArgs: () => [] }
        );
        await el.whenSettled();
        const root = el.shadowRoot;
        root.querySelector('.drp__day[data-date="2026-06-10"]').click();
        root.querySelector('.drp__day[data-date="2026-06-12"]').click();
    });
    await expect.poll(() => steps(page)).toEqual(['beforeSelectCallback']);
    expect(await getSelection()).toEqual([10, null, 0]);
    await page.evaluate(() => (window as any).fixture.answerBeforeSelect(null));
    await expect.poll(getSelection).toEqual([null, null, 0]);
});

test('icon renders as a glyph before the label; isDanger adds the modifier; no internal data-* in dataset', async ({ page }) => {
    const p = pickerById(page, 'ctx-actions');
    const btn = buttonByText(p, 'ICONED');
    await expect(btn.locator('.drp__button-icon')).toHaveText('★');
    await expect(btn).toHaveClass(/drp__button--danger/);
    await attachEventRecorder(p, ['action'], { mapDetail: (d: any) => d.dataset });
    await p.evaluate((el: any) => el.shadowRoot.querySelector('.drp__button[data-id="iconed"]').click());
    await expect.poll(async () => (await getRecordedEvents(page, 'action')).map((event) => event.detail)).toEqual([{}]);
});

test('getMonthDataCallback set after upgrade loads the visible months; reloadMonthData re-runs it', async ({ page }) => {
    const p = pickerById(page, 'ctx-events');
    const header = p.locator('.drp__month-year');
    await p.evaluate(async (el: any) => {
        const { createCallRecorder } = (window as any).fixture.kit;
        // The header text the loader returns; the test flips it before reloadMonthData().
        (window as any).fixture.monthHeaderLabel = 'A';
        el.getMonthDataCallback = createCallRecorder(
            'getMonthDataCallback',
            async ({ year, month }: any) => ({
                monthHeaders: new Map([[`${year}-${String(month + 1).padStart(2, '0')}`, `HDR-${(window as any).fixture.monthHeaderLabel}`]]),
            }),
            { mapArgs: ({ year, month }: any) => [`${year}-${month}`] }
        );
        await el.whenSettled();
    });
    await expect(header).toHaveText('HDR-A');
    const second = await p.evaluate(async (el: any) => {
        (window as any).fixture.monthHeaderLabel = 'B';
        await el.controller.reloadMonthData();
        return el.shadowRoot.querySelector('.drp__month-year').textContent;
    });
    expect(second).toBe('HDR-B');
    expect((await getRecordedCalls(page, 'getMonthDataCallback')).map((call) => call.args[0])).toEqual(['2026-5', '2026-5']);
});

test('el.controller is the frozen core facade: same object across a rebuild, no engine internals', async ({ page }) => {
    const p = pickerById(page, 'ctx-events');
    const r = await p.evaluate(async (el: any) => {
        const c = el.controller;
        const isFrozen = Object.isFrozen(c);
        let didThrow = false;
        try { c.selectToday = () => {}; } catch { didThrow = true; }
        el.visibleMonthCount = 2;             // on:'reinit' → the engine is rebuilt
        await el.whenSettled();
        const isSame = el.controller === c;
        c.selectToday();                       // bound to the CURRENT engine at call time
        return {
            isFrozen, isSame,
            isWriteRefused: didThrow || typeof c.selectToday === 'function',
            hasInternals: 'renderCalendar' in c || 'options' in c,
            start: c.selectedDate ? 'set' : null,
            isOpenType: typeof c.isOpen,
        };
    });
    expect(r).toEqual({ isFrozen: true, isSame: true, isWriteRefused: true, hasInternals: false, start: 'set', isOpenType: 'boolean' });
});

test('icon: a built-in name is a masked core icon (drp__icon--<name>), markup is inserted, other text stays text', async ({ page }) => {
    const p = pickerById(page, 'ctx-events');
    await p.evaluate((el: any) => {
        el.actionButtons = [
            { id: 'named', text: 'NAMED', icon: 'settings' },
            { id: 'svg', text: 'SVG', icon: '<svg class="x-svg" viewBox="0 0 1 1"></svg>' },
            { id: 'glyph', text: 'GLYPH', icon: '★' },
        ];
        return el.whenSettled();
    });
    const named = p.locator('.drp__button[data-id="named"] .drp__button-icon > .km-icon');
    await expect(named).toHaveClass(/drp__icon--settings/);
    expect(await named.evaluate((n) => getComputedStyle(n).display)).toBe('inline-block'); // ICON_CSS adopted
    await expect(p.locator('.drp__button[data-id="svg"] .drp__button-icon > svg.x-svg')).toHaveCount(1);
    await expect(p.locator('.drp__button[data-id="glyph"] .drp__button-icon')).toHaveText('★');
});
