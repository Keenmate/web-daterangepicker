# E2E Test Coverage Checklist

Tracks which features of `web-daterangepicker` have end-to-end test coverage in
`e2e/`. Each row is one user-observable feature. Status legend:

- `✗` — no coverage
- `△` — partial coverage (some paths)
- `✓` — covered

When a row is marked `✓`/`△`, the **Spec** column points at the file under
`e2e/` that exercises it, and **Fixture** at the dedicated HTML page under
`test/` (the spec hits no example pages, only fixtures).

The pure date logic also has a **unit layer** (vitest, `test/unit/`, `npm run test:unit`) —
see [Unit layer](#unit-layer) at the end. Unit tests never render the element.

---

## 1. Selection modes

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| Single-date selection                                         | ✓      | `selection-modes.spec.ts`    | `selection-modes.html`    |
| Range selection (click start → click end)                     | ✓      | `selection-modes.spec.ts`    | `selection-modes.html`    |
| Range: drag-to-adjust start                                   | ✓      | `drag-adjust.spec.ts`        | `drag-adjust.html`        |
| Range: drag-to-adjust end                                     | ✓      | `drag-adjust.spec.ts`        | `drag-adjust.html`        |
| Range: drag-to-adjust with touch pointer events               | ✓      | `drag-adjust-touch.spec.ts`  | `drag-adjust.html`        |
| Range: real finger drag on an endpoint; swipe elsewhere = no drag (CDP) | ✓      | `drag-adjust-touch.spec.ts`  | `drag-adjust.html`        |
| Range: Escape aborts a drag (range restored); mouse draw from scratch | ✓      | `drag-adjust.spec.ts`        | `drag-adjust.html`        |
| Multiple-date selection (toggle individual days)              | ✓      | `selection-modes.spec.ts`    | `selection-modes.html`    |
| `selectedRanges` (range mode) always returns the selection: plain `[{start,end}]`, `split` pieces, independent ranges; getter/setter round-trip | ✓ | `disabled-handling.spec.ts` | `disabled-handling.html` |
| Apply-required: cancel restores `originalInputValue`          | ✓      | `selection-modes.spec.ts`    | `selection-modes.html`    |
| `commitMode`: `'selection'` (default) / `'apply'` / `'manual'`  | ✓      | `selection-modes.spec.ts`    | `selection-modes.html`    |
| `commit-mode="manual"`: no close, no Apply; custom button → `controller.commit()` commits | ✓ | `selection-modes.spec.ts` | `selection-modes.html` |
| `commit-mode="manual"`: picks only stage — nothing written / no events before `commit()` (NOTES #22, fixed) | ✓ | `selection-modes.spec.ts` | `selection-modes.html` |
| `commit-mode="manual"`: outside click doesn't close by default; Escape / `close()` discard the staged pick | ✓ | `selection-modes.spec.ts` | `selection-modes.html` |
| `close-on-outside-click` (`false` in selection mode; `true` overriding the manual default) | ✓ | `selection-modes.spec.ts` | `selection-modes.html` |
| `close-on-select="false"` — booking.com flow: written on every pick, stays open; runtime toggle | ✓ | `selection-modes.spec.ts` | `selection-modes.html` |

## 2. Positioning modes

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| `floating` mode: opens below input                            | ✓      | `floating-placement.spec.ts` | `floating-placement.html` |
| `floating` mode: flips above when no room below               | △      | _covered indirectly by `anchor-stability.html`_ |         |
| `floating` mode: `calendar-placement` override                | ✓      | `floating-placement.spec.ts` | `floating-placement.html` |
| `floating`: escapes `overflow:auto` ancestor (SPFx fix)       | ✓      | `floating-overflow.spec.ts`  | `floating-overflow.html`  |
| `floating`: anchor stable when calendar content grows         | ✓      | `anchor-stability.spec.ts`   | `anchor-stability.html`   |
| `floating`: closes on viewport resize                         | ✓      | `anchor-stability.spec.ts`   | `anchor-stability.html`   |
| `floating`: `close-on-scroll` (default true / false)          | ✓      | `floating-placement.spec.ts` | `floating-placement.html` |
| `inline` mode: renders in-place, never hidden                 | ✓      | `positioning-modes.spec.ts`  | `positioning-modes.html`  |
| `modal` mode: centered overlay + backdrop                     | ✓      | `positioning-modes.spec.ts`  | `positioning-modes.html`  |
| `modal` mode: backdrop click closes                           | ✓      | `positioning-modes.spec.ts`  | `positioning-modes.html`  |
| `modal` mode: body scroll locked while open                   | ✓      | `positioning-modes.spec.ts`  | `positioning-modes.html`  |
| `modal` mode: input blurred to suppress mobile keyboard; focus restored on close after a keyboard open (NOTES #29, fixed) | ✓ | `positioning-modes.spec.ts` | `positioning-modes.html` |
| `modal` mode: container-query inner layout tiers              | ✗      |      |         |
| `mobile-modal-breakpoint` auto-engages modal at small widths  | ✓      | `misc-features.spec.ts`      | `misc-features.html`      |
| Positioning-mode flip leaves no zombie floating picker / drift warning | ✓ | `mode-flip.spec.ts` | `mode-flip.html` |
| Selection/picker-mode flip: compatible selection carried + reformatted, otherwise input cleared | ✓ | `mode-flip.spec.ts` | `mode-flip.html` |

## 3. Trigger / open-close

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| `open-trigger="focus"` — opens on input focus        | ✓      | `triggers.spec.ts`           | `triggers.html`           |
| `open-trigger="typing"` — opens when user types      | ✓      | `triggers.spec.ts`           | `triggers.html`           |
| `open-trigger="manual"` — only opens via open()      | ✓      | `triggers.spec.ts`           | `triggers.html`           |
| ↓ / Alt+↓ opens a closed calendar (focus + typing; not manual / readonly), highlights the selected day / range end / today | ✓ | `triggers.spec.ts` | `triggers.html` |
| Click outside closes (floating)                               | ✓      | `triggers.spec.ts`           | `triggers.html`           |
| Escape closes                                                 | ✓      | `keyboard-navigation.spec.ts`| `keyboard-navigation.html`|
| Re-click input after scroll-close reopens (#3 regression)     | ✓      | `triggers.spec.ts`           | `triggers.html`           |
| `open()` is idempotent (no double-init on focus+mousedown)    | ✓      | `triggers.spec.ts`, `api-extras.spec.ts` | `triggers.html`, `api-extras.html` |
| `toggle()` opens / closes                                     | ✓      | `api-extras.spec.ts`         | `api-extras.html`         |

## 4. Multi-month layout

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| `visible-month-count="2"` shows two adjacent months          | ✓      | `multi-month.spec.ts`        | `multi-month.html`        |
| Horizontal multi-month layout (flex row)                      | ✓      | `multi-month.spec.ts`        | `multi-month.html`        |
| Grid layout (`grid-rows` × `grid-columns`)                    | ✓      | `multi-month.spec.ts`        | `multi-month.html`        |
| Collision prevention: adjacent columns can't show same month  | ✓      | `multi-month.spec.ts`        | `multi-month.html`        |
| Per-column independent navigation                             | ✓      | `multi-month.spec.ts`        | `multi-month.html`        |
| `enable-unified-navigation`: single header drives all columns        | △      | `multi-month.spec.ts`        | `multi-month.html`        |
| `unified-navigation-anchor-index`: unified month/year pick lands in column N | ✓ | `multi-month.spec.ts` | `multi-month.html` |
| `month-layout` row → grid at runtime renders the grid | ✓ | `multi-month.spec.ts` | `multi-month.html` |
| `month-layout` switch keeps the range (NOTES #21, fixed) | ✓ | `multi-month.spec.ts` | `multi-month.html` |
| `unified-header-interactive` opens unified rolling selector   | ✓      | `misc-features.spec.ts`      | `misc-features.html`      |
| Always-6-week rendering (42 cells, stable height in modal)    | ✓      | `positioning-modes.spec.ts`  | `positioning-modes.html`  |

## 5. Navigation

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| Prev / next month buttons                                     | ✓      | `navigation-extras.spec.ts`  | `navigation-extras.html`  |
| Rolling year/month selector toggles via month-year header     | ✓      | `navigation-extras.spec.ts`  | `navigation-extras.html`  |
| Rolling list scrolls without chaining to page                 | ✓      | `rolling-selector.spec.ts`   | `rolling-selector.html`   |
| Rolling list border-box (no overflow into elements below)     | ✓      | `rolling-selector.spec.ts`   | `rolling-selector.html`   |
| Keyboard: arrows (day), Ctrl+arrows / PgUp/PgDn (month)       | ✓      | `keyboard-navigation.spec.ts` | `keyboard-navigation.html` |
| Keyboard: Home/End (start/end of month)                       | ✓      | `keyboard-navigation.spec.ts` | `keyboard-navigation.html` |
| Keyboard: Ctrl+Home/End (year jump, step year-by-year)        | ✓      | `keyboard-navigation.spec.ts`, `navigation-extras.spec.ts` | `keyboard-navigation.html`, `navigation-extras.html` |
| Keyboard: Ctrl+Home/End leave a single focused day (NOTES #26, fixed) | ✓ | `keyboard-navigation.spec.ts` | `keyboard-navigation.html` |
| Day grid: ARIA grid roles, one tab stop, real-focus arrows (disabled skipped, RTL), PgDn / Shift+PgDn, month-edge arrows (LTR / RTL, min / max edge stays, from a neighbour-month cell), Enter / Space, focus back to the input | ✓ | `day-grid.spec.ts` | `day-grid.html` |
| Keyboard: `t` jumps to today                                  | ✓      | `keyboard-navigation.spec.ts` | `keyboard-navigation.html` |
| Keyboard: crossing a month edge leaves a single focused day   | ✓      | `keyboard-navigation.spec.ts` | `keyboard-navigation.html` |
| `beforeScrollCallback`: keyboard day reveal + time-roll / wheel-column centring (ctx, `false` skips, options replace) | ✓ | `before-scroll.spec.ts` | `before-scroll.html` |
| Clicks inside the floating calendar keep it open and reach page-level click listeners; an outside click closes | ✓ | `calendar-clicks.spec.ts` | `calendar-clicks.html` |
| Attribute values escaped with core `escapeHtml` (`data-tooltip` round-trips `& " '` and markup) | ✓ | `tooltips.spec.ts` | `tooltips.html` |
| Keyboard: Enter selects, Escape closes                        | ✓      | `keyboard-navigation.spec.ts` | `keyboard-navigation.html` |
| Keyboard: Tab cycles between month columns                    | ✓      | `navigation-extras.spec.ts`  | `navigation-extras.html`  |

## 6. Input behavior

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| Input mask: progressive auto-format as user types             | ✓      | `input-behavior.spec.ts`     | `input-behavior.html`     |
| Custom `date-format-mask` (YYYY-MM-DD, DD.MM.YYYY, etc.)      | ✓      | `input-behavior.spec.ts`     | `input-behavior.html`     |
| Progressive parsing: calendar follows valid typed segments    | ✓      | `input-behavior.spec.ts`     | `input-behavior.html`     |
| Typed date → value: single / range commit (`el.value`, form field, one `change`), DD.MM.YYYY, incomplete / impossible = no change, beforeSelectCallback adjust / reject, apply (Enter = Apply, Apply button) / manual (`commit()`) staging; datetime typing = fixme (not implemented); clearing (emptied text / footer Clear / ✕ / beforeSelectCallback `null`) commits an empty value + one `change` (none when empty), staged in apply / manual (Apply / Enter / `commit()`, close discards); opening on a committed range = no change; a discard restores the committed text / ✕ / value (open + closed calendar); multiple apply / manual: a discard restores the committed days (+ text, ✕, after `selectedDates`), Apply / `commit()` commit them; apply / manual × (typed date / ✕ / pick) × (Tab away / click elsewhere / Escape), calendar open + closed: leaving the field discards (calendar + year/month selector = inside; Apply click, Enter, `commit()` before leaving, an app button calling `commit()` still commit) | ✓ | `typed-value.spec.ts` | `typed-value.html` |
| Sizing = `--drp-rem` (presets 8 / 10 / 14 px scale the field, its icons and the calendar popup proportionally; `--drp-input-height` tweak; a removed `input-size` attribute is ignored) | ✓ | `sizing-theming.spec.ts` | `sizing-theming.html` |
| `placeholder-format-mask` fills placeholder when no explicit one | ✓   | `api-extras.spec.ts`         | `api-extras.html`         |

## 7. Date restrictions

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| `min-date` / `max-date` disable out-of-range days             | ✓      | `date-restrictions.spec.ts`  | `date-restrictions.html`  |
| `disabled-weekdays` (Sat/Sun, etc.)                           | ✓      | `date-restrictions.spec.ts`  | `date-restrictions.html`  |
| `disabledDates` (specific dates)                              | ✓      | `disabled-handling.spec.ts`  | `disabled-handling.html`  |
| `initial-date` controls opening month                         | ✓      | `date-restrictions.spec.ts`  | `date-restrictions.html`  |
| `rolling-year-range` (absolute; runtime change)               | ✓      | `date-restrictions.spec.ts`, `rolling-selector.spec.ts` | `date-restrictions.html`, `rolling-selector.html` |
| `rolling-year-range` relative `-1:+2` (from today's year), mixed `2023:+1`, single `2026`; invalid → warn + keep (NOTES #27, fixed) | ✓ | `rolling-selector.spec.ts` | `rolling-selector.html` |
| `rolling-month-range`                                         | ✗      |      |         |
| Rolling selector: min/max-date bound years, disable months; disabled month inert | ✓ | `rolling-selector.spec.ts` | `rolling-selector.html` |

## 8. Range over disabled dates (`disabledDatesHandling`)

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| `'allow'`: range crosses disabled days                        | ✓      | `disabled-handling.spec.ts`  | `disabled-handling.html`  |
| `'prevent'`: blocks selection crossing disabled               | ✓      | `disabled-handling.spec.ts`  | `disabled-handling.html`  |
| `'block'`: snaps to last enabled before disabled gap          | ✓      | `disabled-handling.spec.ts`  | `disabled-handling.html`  |
| `'split'`: yields multiple ranges in event detail             | ✓      | `disabled-handling.spec.ts`  | `disabled-handling.html`  |
| `'individual'`: yields flat enabled-dates array               | ✓      | `disabled-handling.spec.ts`  | `disabled-handling.html`  |
| `highlight-disabled-in-range` toggles styling                 | ✓      | `disabled-handling.spec.ts`  | `disabled-handling.html`  |
| Metadata-disabled day (`specialDates` / `getDateMetadataCallback`) = a rule-disabled one: keyboard skip, no selection, range gaps, drag snap; the callback asked for rendered days only | ✓ | `metadata-disabled.spec.ts` | `metadata-disabled.html` |

## 9. Action buttons & summary

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| Today button jumps + selects today                            | ✓      | `action-buttons.spec.ts`     | `action-buttons.html`     |
| Clear button clears selection + input                         | ✓      | `action-buttons.spec.ts`     | `action-buttons.html`     |
| Apply commits pending selection, closes picker                | ✓      | `selection-modes.spec.ts`    | `selection-modes.html`    |
| Apply fires `change` (once) and refreshes the form value (NOTES #17) | ✓ | `selection-modes.spec.ts` | `selection-modes.html` |
| `show-today-button` / `show-clear-button` / `commit-mode="apply"` (Apply button) | ✓    | `action-buttons.spec.ts`     | `action-buttons.html`     |
| Custom `actionButtons` array (incl. `action` event)           | ✓      | `events-api.spec.ts`         | `events-api.html`         |
| Action-button tooltip on hover                                | ✓      | `tooltips.spec.ts`           | `tooltips.html`           |
| `show-summary="false"` omits summary block entirely           | ✓      | `action-buttons.spec.ts`     | `action-buttons.html`     |
| Actions `border-top` only when summary is visible             | ✓      | `summary-actions.spec.ts`    | `summary-actions.html`    |
| Visible summary has `margin-top` (gap from months)            | ✓      | `summary-actions.spec.ts`    | `summary-actions.html`    |
| Range summary text reflects selected days/nights              | △      | `selection-modes.spec.ts`    | `selection-modes.html`    |
| `renderSummaryCallback` overrides summary HTML                | ✓      | `action-buttons.spec.ts`     | `action-buttons.html`     |

## 10. Custom rendering / callbacks

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| `renderDayCallback` (full replacement)                        | ✓      | `callbacks-extra.spec.ts`    | `callbacks-extra.html`    |
| `renderDayContentCallback` (augmentation)                     | ✓      | `callbacks.spec.ts`          | `callbacks.html`          |
| `getMonthHeaderCallback` overrides per-month header           | ✓      | `callbacks.spec.ts`          | `callbacks.html`          |
| `getUnifiedHeaderCallback` overrides unified-mode header text | ✓      | `callbacks-extra.spec.ts`    | `callbacks-extra.html`    |
| `getCustomStylesCallback` injects styles into Shadow DOM      | ✓      | `callbacks-extra.spec.ts`    | `callbacks-extra.html`    |
| Page-wide `window.components[tag].customStyles` / `.getCustomStylesCallback` style every picker; instance `custom-styles` / callback override it (core `createCustomStyles`) | ✓ | `custom-styles.spec.ts` | `custom-styles.html` |
| Dev: custom CSS setting a `--drp-*` variable no style reads warns once per name with a "Did you mean" hint (core `lintCssVars`, G26) | ✓ | `custom-styles.spec.ts` | `custom-styles.html` |
| A disabled picker's hidden form inputs are not submitted (own `disabled`, set at creation or later) | ✓ | `form-association.spec.ts` | `form-association.html` |
| `week-start-day="auto"` follows the `locale` input (also on a live locale change) | ✓ | `locale.spec.ts` | `locale.html` |
| Closed sets refused through core `input-rejected`: `calendar-placement`, `week-start-day`, `disabled-weekdays`, `month-names`, `weekday-names` | ✓ | `sizing-theming.spec.ts`, `locale.spec.ts` | `sizing-theming.html`, `locale.html` |
| Calendar popover (core `createPopover`): resize close, unrelated-scroller scroll keeps it open, a page `open()` keeps it open through its click, Escape in a compact field reverts the edit first | ✓ | `floating-placement.spec.ts`, `time-picker.spec.ts` | `floating-placement.html`, `time-picker.html` |
| Modal page scroll lock (core `lockBodyScroll`, `<html>` overflow-x clamp) | ✓ | `positioning-modes.spec.ts` | `positioning-modes.html` |
| `beforeSelectCallback`: accept / `false` / `DateRange[]` (adjust to N ranges, replaces the previous selection) | ✓ | `callbacks.spec.ts`  | `callbacks.html`          |
| `beforeSelectCallback` returning `null` clears                | ✓      | `context-callbacks.spec.ts`  | `context-callbacks.html`  |
| `beforeMonthChangeCallback` returning `false` blocks          | ✓      | `callbacks.spec.ts`          | `callbacks.html`          |
| slow async `beforeMonthChangeCallback`: rapid clicks don't stack, refusal keeps month | ✓ | `callbacks.spec.ts` | `callbacks.html` |
| `getMonthDataCallback` bulk metadata (set after upgrade) + `reloadMonthData()` | ✓ | `context-callbacks.spec.ts` | `context-callbacks.html` |
| `specialDates` + `*Member` property mapping                   | ✓      | `callbacks-extra.spec.ts`    | `callbacks-extra.html`    |
| `getDateMetadataCallback` per-date                            | ✓      | `callbacks.spec.ts`          | `callbacks.html`          |

## 11. Tooltips

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| Day-cell tooltip on hover                                     | ✓      | `tooltips.spec.ts`           | `tooltips.html`           |
| Badge tooltip                                                 | ✓      | `misc-features.spec.ts`      | `misc-features.html`      |
| `getBadgeTooltipCallback` text (overrides / supplies)         | ✓      | `tooltips.spec.ts`           | `tooltips.html`           |
| Action-button tooltip                                         | ✓      | `tooltips.spec.ts`           | `tooltips.html`           |
| Tooltips escape `overflow:auto` ancestor (position: fixed)    | ✓      | `tooltips.spec.ts`           | `tooltips.html`           |

## 12. Locale & i18n

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| `locale="auto"` detects from browser (de-DE / en-US)          | ✓      | `locale.spec.ts`             | `locale.html`             |
| Explicit `locale="de"` / `"fr"` / etc.                        | ✓      | `locale.spec.ts`             | `locale.html`             |
| Page-wide `window.components.locale` localizes pickers without `locale`; instance wins; runtime change re-renders | ✓ | `page-locale.spec.ts` | `page-locale.html` |
| Page-wide labels (flat `window.components.locale.labels['web-daterangepicker.<key>']`) apply live, instance `labels` win per key; `translateCallback` gets the full key + the context raw (`params.ctx`) | ✓ | `page-locale.spec.ts` | `page-locale.html` |
| Element `translateCallback` beats the page-wide one, `null` passes on, instance `labels` win; a change re-renders live | ✓ | `page-locale.spec.ts` | `page-locale.html` |
| Custom `renderSummaryCallback` `ctx.labels` = core `createLabelsView` (only `text` / `html`, frozen): element + page `translateCallback`, locale-formatted numbers, instance `labels` win | ✓ | `page-locale.spec.ts` | `page-locale.html` |
| Unset `date-format-mask` = the locale format (cs / en-US / en-GB / de range / datetime), page-wide `dateFormat`, explicit mask wins, locale change re-writes the text + hint, typing round-trips (cs, sk, de, hr, ko, nl, en-US, auto-pad, cs range) | ✓ | `locale-date-format.spec.ts` | `locale-date-format.html` |
| Paste: core `readPasteText`, cleaned + masked (synthetic ClipboardEvent, clipboard stubbed) | ✓ | `input-behavior.spec.ts` | `input-behavior.html` |
| IME composition: core `observeTextInput` / `isImeEnter` — no mask while composing, masked on `compositionend`; composing keydown not filtered | ✓ | `input-behavior.spec.ts` | `input-behavior.html` |
| `labels` overrides individual UI strings (property + JSON attribute, `{ctx.count}`, live update); `locale` only changes Intl names | ✓      | `locale.spec.ts`             | `locale.html`             |
| `monthNames` override (property)                              | ✓      | `locale.spec.ts`             | `locale.html`             |
| `month-names` override (pipe-delimited attribute)             | ✓      | `locale.spec.ts`             | `locale.html`             |
| `weekday-names` override (pipe-delimited, Sunday-indexed)     | ✓      | `locale.spec.ts`             | `locale.html`             |
| `weekday-names` rotates by `week-start-day` (Wednesday-first) | ✓      | `locale.spec.ts`             | `locale.html`             |
| `month-names` / `weekday-names` bad segment count ignored     | ✓      | `locale.spec.ts`             | `locale.html`             |
| `week-start-day="auto"` follows locale (Monday / Sunday)      | ✓      | `locale.spec.ts`             | `locale.html`             |
| Explicit `week-start-day` integer                             | ✓      | `locale.spec.ts`             | `locale.html`             |

## 13. Events & API

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| `change` event with full detail                               | ✓      | `events-api.spec.ts`         | `events-api.html`         |
| `apply` event                                                 | n/a    | _picker dispatches `change` on apply; no separate event_ |         |
| `cancel` event                                                | n/a    | _no event; pending selection restores prior input value_ |         |
| `action` event fires once per custom button click             | ✓      | `events-api.spec.ts`         | `events-api.html`         |
| `selectedDate` / `selectedRanges` setters → input + classes   | ✓      | `api-extras.spec.ts`         | `api-extras.html`         |
| `selectedDates` / `selectedRanges` (multiple) setters survive open (NOTES #25, fixed) | ✓ | `api-extras.spec.ts`    | `api-extras.html`         |
| Selection setters refresh the form value (NOTES #24, fixed) | ✓ | `api-extras.spec.ts`    | `api-extras.html`         |
| `clearSelection()` clears input, classes, form value          | ✓      | `api-extras.spec.ts`         | `api-extras.html`         |
| `setRollingItemAlignment()` sets the variable                 | ✓      | `api-extras.spec.ts`         | `api-extras.html`         |
| `setRollingItemAlignment()` survives a rebuild (NOTES #15, fixed) | ✓ | `api-extras.spec.ts`    | `api-extras.html`         |
| `isOpen` setter opens/closes programmatically                 | ✓      | `events-api.spec.ts`, `triggers.spec.ts` | `events-api.html`, `triggers.html` |
| `updateOptions(partial)` survives without losing selection    | ✓      | `events-api.spec.ts`         | `events-api.html`         |
| `showMessage` / `hideMessage`                                 | ✓      | `api-extras.spec.ts`         | `api-extras.html`         |
| raw-HTML `showMessage` + the built-in ✕ (`hide-message`)      | ✓      | `imperative-feedback.spec.ts`| `imperative-feedback.html`|
| `value` setter populates input + selection + form value       | ✓      | `events-api.spec.ts`, `api-extras.spec.ts` | `events-api.html`, `api-extras.html` |
| `value` getter right after `setAttribute('value')` (NOTES #14, fixed) | ✓ | `api-extras.spec.ts` | `api-extras.html`       |
| `disabled` setter disables input + suppresses open            | ✓      | `events-api.spec.ts`         | `events-api.html`         |
| HTML `data-action="custom" data-id` in `showMessage` → `action` (`source: 'message'`, `dataset`) | ✓ | `context-callbacks.spec.ts` | `context-callbacks.html` |
| Internal controls (nav arrows) do not fire `action`           | ✓      | `context-callbacks.spec.ts`  | `context-callbacks.html`  |
| `onChange` twin receives the detail (same object as `change`) | ✓      | `context-callbacks.spec.ts`  | `context-callbacks.html`  |
| Input field = web-multiselect flex row: `.drp__input-wrapper` box (border, `:focus-within` ring), borderless input, ✕ + calendar flex siblings spaced by `--drp-input-gap`, long text stops before the ✕, RTL mirror, `--drp-rem` 8 / 14 px icons inside, the ✕ glyph = the calendar icon and its box = glyph + 0.4em at rem 8–14, a press on the icon / padding opens, popover anchors to the box | ✓ | `input-field.spec.ts` | `input-field.html` |
| Action-button icons (core `renderIcon`): built-in mask, icon-font `<i class="drp__icon …">`, element `renderIconCallback` beats the page hook, `null` falls through, built-ins never reach a hook, re-render on change | ✓ | `icons.spec.ts` | `icons.html` |
| `month-change` event after navigation (`visibleMonths`)       | ✓      | `context-callbacks.spec.ts`  | `context-callbacks.html`  |

## 14. Visual states

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| Selected day class                                            | ✓      | `selection-modes.spec.ts`    | `selection-modes.html`    |
| Range start / middle / end classes                            | ✓      | `visual-states.spec.ts`      | `visual-states.html`      |
| Today highlight                                               | ✓      | `visual-states.spec.ts`      | `visual-states.html`      |
| Disabled day styling                                          | ✓      | `date-restrictions.spec.ts`  | `date-restrictions.html`  |
| Hover preview during range selection (`--hover-preview`, per `disabled-dates-handling`) | ✓ | `hover-preview.spec.ts` | `hover-preview.html` |
| Drag-preview classes during drag-adjust                       | ✓      | `drag-adjust.spec.ts`        | `drag-adjust.html`        |
| Keyboard-focused day class                                    | ✓      | `keyboard-navigation.spec.ts`| `keyboard-navigation.html`|
| Weekend `--weekend` class + `data-weekday` hook               | ✓      | `visual-states.spec.ts`      | `visual-states.html`      |
| Adjacent-month (faded) days                                   | ✓      | `visual-states.spec.ts`      | `visual-states.html`      |
| Invalid-range error styling (`ctx.markRangeInvalid()`)        | ✓      | `misc-features.spec.ts`      | `misc-features.html`      |

## 15. Sizing & theming

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| `spacing` / `font-size` / `cell-size` scale variants          | n/a    | _attributes documented in CLAUDE.md but not implemented (see NOTES.md #11)_ |         |
| CSS-variable overrides flow through                           | ✓      | `sizing-theming.spec.ts`     | `sizing-theming.html`     |

## 16. v2.0.0 symmetric feedback API & interaction model

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| `showSummary(html)` pins custom summary HTML (--visible)      | ✓      | `imperative-feedback.spec.ts`| `imperative-feedback.html`|
| Summary override survives re-render until selection commits   | ✓      | `imperative-feedback.spec.ts`| `imperative-feedback.html`|
| `hideSummary()` / `refreshSummary()` re-derive summary        | ✓      | `imperative-feedback.spec.ts`| `imperative-feedback.html`|
| `showLoader()` full-calendar overlay + single-instance guard  | ✓      | `imperative-feedback.spec.ts`| `imperative-feedback.html`|
| `showLoader('summary')` / `('message')` in-block spinner      | ✓      | `imperative-feedback.spec.ts`| `imperative-feedback.html`|
| `showLoader(target)` / `hideLoader(target)`                   | ✓      | `imperative-feedback.spec.ts`| `imperative-feedback.html`|
| Summary loader added in `change` handler survives commit re-render | ✓ | `imperative-feedback.spec.ts`| `imperative-feedback.html`|
| Action-item render callbacks receive the picker context (`controller`, `element`, presentation) | ✓ | `context-callbacks.spec.ts` | `context-callbacks.html` |
| `el.controller` = core `createControllerFacade`: frozen, same object across a rebuild, bound to the current engine, no internals | ✓ | `context-callbacks.spec.ts` | `context-callbacks.html` |
| Action-button `icon` through core `renderIcon`: ASCII name → `.km-icon.drp__icon--<name>` (ICON_CSS), markup raw, emoji text | ✓ | `context-callbacks.spec.ts` | `context-callbacks.html` |
| `onClick` receives the action detail (`action`, `id`, `source`) | ✓    | `context-callbacks.spec.ts`  | `context-callbacks.html`  |
| Order: `beforeActionCallback` → `onClick` → built-in → `onAction` → `action` event (one detail) | ✓ | `context-callbacks.spec.ts` | `context-callbacks.html` |
| `beforeActionCallback` returning `false` (async) cancels everything | ✓ | `context-callbacks.spec.ts` | `context-callbacks.html` |
| Each custom button gets its own tooltip                       | ✓      | `context-callbacks.spec.ts`  | `context-callbacks.html`  |
| `getTextCallback` / `getClassCallback` / `getTooltipCallback` via ctx | ✓ | `context-callbacks.spec.ts`  | `context-callbacks.html`  |
| `getIsVisibleCallback` / `getIsDisabledCallback` / `getIsToggledCallback` via ctx | ✓ | `context-callbacks.spec.ts` | `context-callbacks.html` |
| Custom items render `data-action="custom"` + `data-id`; string shorthand renders a built-in | ✓ | `context-callbacks.spec.ts` | `context-callbacks.html` |

## 17. Form association

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| `el.form` resolves the containing form                        | ✓      | `form-association.spec.ts`   | `form-association.html`   |
| `<label for>` / wrapping `<label>` click focuses the input (opens the calendar: trigger focus); the input is named by the label / host `aria-label`, a later label change renames it, unlabelled keeps its own; a disabled host ignores the click (core §6.6) | ✓ | `form-label.spec.ts` | `form-association.html` |
| Selection submits the ISO value under `name` (single entry)   | ✓      | `form-association.spec.ts`   | `form-association.html`   |
| Programmatic `value` reflected into the submission            | ✓      | `form-association.spec.ts`   | `form-association.html`   |
| `form.reset()` clears selection + submitted value             | ✓      | `form-association.spec.ts`   | `form-association.html`   |
| `form.reset()` restores the selection parsed from the default `value` attribute (NOTES #13) | ✓ | `api-extras.spec.ts`, `form-association.spec.ts` | `api-extras.html`, `form-association.html` |
| `value` attribute = initial selection; `el.value` (assigned twice) never writes the attribute; submit sends current state | ✓ | `form-association.spec.ts` | `form-association.html` |
| Invalid `value` attribute → warning, empty selection, attribute untouched | ✓ | `form-association.spec.ts` | `form-association.html` |
| Inline picker submits via hidden field                        | ✓      | `form-association.spec.ts`   | `form-association.html`   |
| Range → ISO interval; split range → each sub-range            | ✓      | `form-association.spec.ts`   | `form-association.html`   |
| `value-format` json / array; `getValueFormatCallback`         | ✓      | `form-association.spec.ts`   | `form-association.html`   |
| Range mode = list of ranges: json `[{start,end}]`, array one `name[]` per range, round-trip of several ranges | ✓ | `form-association.spec.ts` | `form-association.html` |
| Throwing `getValueFormatCallback` → `''`, `validity.customError` + `errors.valueFormat` label message (live label change), `value-format-error` + twin, submit blocked (`invalid`), `novalidate` submits `''`, recovery | ✓ | `form-association.spec.ts` | `form-association.html` |
| `el.value` = submitted value (string / `string[]` for array); `value-format-mask` + `value-separator` (text / json / array / multiple / datetime), parse back, live change | ✓ | `form-association.spec.ts` | `form-association.html` |
| `required`: empty → `valueMissing` + `errors.required` message (label override), `:state(required)`, reflects, `aria-required` on the inner input; submit blocked (`invalid`); a pick / `el.value` clears it; ✕ / `clearSelection()` / `controller.clearSelection()` / `value = ''` → missing again; half-picked range / partly typed text = empty; `form.reset()`; readonly / disabled / disabled fieldset → never missing; time mode; independent of the format `customError`; no "anchor rejected" after a rebuild | ✓ | `required-validity.spec.ts` | `required-validity.html` |

## 18. Lock / readonly

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| `lock()` / `unlock()` / `toggleLock()`                        | ✓      | `lock.spec.ts`               | `lock.html`               |
| Aspect locks: selection, actions, navigation (incl. rolling), open | ✓ | `lock.spec.ts`               | `lock.html`               |
| `readonly` = native readonly (SPEC §6.4): selection / actions / open locked, month navigation live, reflects to `lockedAspects` | ✓ | `lock.spec.ts` | `lock.html` |
| Removing `readonly` keeps an explicit `lock()` of another aspect | ✓ | `lock.spec.ts` | `lock.html` |
| Calls from code under `readonly` + a navigation lock (`controller.prevMonth()` / `nextMonth()`, selection setters, `clearSelection()`) | ✓ | `lock.spec.ts` | `lock.html` |
| `disabled`: inline calendar inert + greyed, code calls work; an open floating calendar closes; survives a rebuild | ✓ | `lock.spec.ts` | `lock.html` |
| `isReadonly = false` removes the `readonly` attribute (reflects) | ✓ | `lock.spec.ts` | `lock.html` |
| Full lock does not block the programmatic API                 | ✓      | `lock.spec.ts`               | `lock.html`               |

## 19. Device-adaptive presentation & mobile

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| Desktop: `presentation="auto"` → floating; forced `fullscreen` applies | ✓ | `presentation-desktop.spec.ts` | `presentation.html` |
| Phone: auto → full-screen sheet, ✕ close, header merge, `show-fullscreen-input`, keyboard-off, `fullscreen-autofocus` (input moves into the header); modal sheet (core `.km-sheet` frame + modal session: page inert, Tab trapped, Escape closes, focus back to the input), `--drp-fullscreen-*` drive the frame, opening closes a page floating calendar | ✓ | `presentation-phone.spec.ts` | `presentation.html` |
| Responsive rules (core §6.7): `device` map / callback / per-tag rule vs explicit attr (desktop); `breakpoint` axis on a narrowed desktop + old shape ignored; device beats breakpoint on a phone | ✓ | `presentation-desktop.spec.ts`, `presentation-phone.spec.ts` | `presentation.html` |
| Tablet: auto → modal; tap opens and stays open (ghost click); backdrop tap obeys `close-on-outside-click`; a page overlay opening in code does not dismiss the modal (W11 / BG6) | ✓      | `presentation-tablet.spec.ts` | `presentation.html` |
| Back gesture closes modal / full-screen without navigating    | ✓      | `back-gesture.spec.ts`       | `presentation.html` |
| Adaptive action set: rich on desktop, essentials on phone     | ✓      | `adaptive-actions.spec.ts`, `adaptive-actions-phone.spec.ts` | `adaptive-actions.html` |
| Container-width compaction (2 → 1 month, hides Today/Clear) keeps the range | ✓ | `responsive-compact.spec.ts` | `responsive-compact.html` |

## 20. Theme signals, dark mode & icon tokens

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| Page dark signals flip a picker; per-instance `data-theme` wins; `theme-source="closest"` | ✓ | `theme-signals.spec.ts` | `dark-mode.html` |
| Hover / selected day readable on dark pages                   | ✓      | `dark-mode.spec.ts`          | `dark-mode.html`          |
| `--drp-rem` / icon / shadow / easing tokens chain to `--base-*` | ✓    | `icon-theming.spec.ts`       | `icon-theming.html`       |

## 21. Overlay coordination

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| Opening a second picker closes the first                      | ✓      | `single-active.spec.ts`      | `single-active.html`      |
| External `km-overlay-activate` closes an open picker         | ✓      | `single-active.spec.ts`      | `single-active.html`      |
| `overlay-group`: different groups coexist, same group dismisses, ungrouped independent | ✓ | `single-active.spec.ts` | `single-active.html` |

## 22. Time picker

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| `picker-mode="time"`: rolls; pick + Apply commits `selectedTime` + input | ✓ | `time-picker.spec.ts` | `time-picker.html` |
| `picker-mode="datetime"`: grid + rolls, commits `selectedDatetime`; ISO setter splits | ✓ | `time-picker.spec.ts` | `time-picker.html` |
| `selectedTime` setter renders rolls + input                   | ✓      | `time-picker.spec.ts`        | `time-picker.html`        |
| `time-display` clock / wheel / compact each commit            | ✓      | `time-picker.spec.ts`        | `time-picker.html`        |
| Apply fires `change` (NOTES #17, fixed)                    | ✓      | `time-picker.spec.ts`   | `time-picker.html`        |
| Runtime `time-display` switch renders the new UI (NOTES #18, fixed) | ✓ | `time-picker.spec.ts` | `time-picker.html`        |
| `placeholder-time-format-mask` hint in time mode; fallback to `time-format-mask`; datetime = date + ' ' + time hint; follows runtime changes (NOTES #19, fixed) | ✓ | `time-picker.spec.ts` | `time-picker.html` |
| `hour-cycle` h12 (1-12 + AM/PM, formats `hh:mm a`); derived from the mask | ✓ | `time-options.spec.ts` | `time-options.html` |
| Runtime `hour-cycle` switch keeps the time (NOTES #21, fixed) | ✓ | `time-options.spec.ts`  | `time-options.html`       |
| `time-step` (declared + runtime)                              | ✓      | `time-options.spec.ts`       | `time-options.html`       |
| `show-seconds` (declared + runtime toggle)                | ✓      | `time-options.spec.ts`       | `time-options.html`       |
| `show-now-button`: Now commits the pinned now; hidden (declared + runtime) | ✓ | `time-options.spec.ts` | `time-options.html` |
| Runtime `time-format-mask` change incl. derived hour cycle (NOTES #20, fixed) | ✓ | `time-options.spec.ts`  | `time-options.html`       |
| Phone full-screen sheet: time / datetime / wheel commit via Apply; ✕ discards | ✓ | `mobile-time.spec.ts` | `mobile-time-e2e.html` |

## 23. Lifecycle

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| `open` / `close` events + `onOpen` / `onClose` fire once per transition; no `select` event | ✓ | `events-api.spec.ts` | `events-api.html` |
| `<fieldset disabled>` disables the input (core `isEffectivelyDisabled`); the fieldset never writes `isDisabled` | ✓ | `events-api.spec.ts` | `events-api.html` |
| `disabled` attribute → `isDisabled = false` re-enables (reflects); fieldset toggle while own attribute set | ✓ | `events-api.spec.ts` | `events-api.html` |
| `headers.fullscreen` heading + `ariaLabels.close` ✕ ARIA label | ✓ | `presentation-phone.spec.ts` | `presentation.html` |
| `defer` holds the build; attribute removal / core `release()` builds once; `ready` never re-fires (reinit, reconnect); `ready` attribute / `isReady` / `whenReady()` / `:state(ready)`; `destroy()` tears down + inert | ✓ | `defer-ready.spec.ts` | `defer-ready.html` |
| DOM move keeps input value, form value, a half-picked range; no second `ready` | ✓ | `lifecycle.spec.ts` | `lifecycle.html` |
| DOM move keeps the committed selection state + open state (D1, NOTES #16, fixed) | ✓ | `lifecycle.spec.ts` | `lifecycle.html` |
| DOM move / removal pauses document listeners; re-insert re-activates (outside click) | ✓ | `lifecycle.spec.ts` | `lifecycle.html` |

## 24. Misc: transitions, logging, RTL

| Feature                                                       | Status | Spec | Fixture |
| ------------------------------------------------------------- | :----: | ---- | ------- |
| Motion: transitions on by default (contract speeds); `--drp-transition-*: 0s` and reduced motion turn them off | ✓ | `misc-features.spec.ts` | `misc-features.html` |
| `/logging` `DRP:*` loggers at `warn` by default (no debug lines; warnings visible) | ✓ | `logging.spec.ts` | `logging.html` |
| `window.components['web-daterangepicker'].logging` turns debug on / back to `warn` | ✓ | `logging.spec.ts` | `logging.html` |
| `el.enableLogging()` / `disableLogging()` per instance (core) | ✓ | `logging.spec.ts` | `logging.html` |
| Removed `show-debug-info` attribute has no effect | ✓ | `logging.spec.ts` | `logging.html` |
| Building a picker doesn't override `window.components.logging` | ✓ | `logging.spec.ts` | `logging.html` |
| RTL: header + grid mirror (prev on the right)                 | ✓      | `rtl.spec.ts`                | `rtl.html`                |
| RTL: chevrons point outward, ArrowLeft = next day (NOTES #28, fixed) | ✓ | `rtl.spec.ts`        | `rtl.html`                |
| RTL: Ctrl+ArrowLeft/Right = next/previous month; runtime `dir` flip on the element | ✓ | `rtl.spec.ts` | `rtl.html` |
| Wheel commit logs via `console.log` (NOTES #23, fixed — removed) | ✓ | _no test (console noise)_ |              |

## Unit layer

vitest, node environment, `TZ=Europe/Prague` pinned in `vitest.config.ts` (a DST zone — the 23h / 25h days are
exercised). **Spec** is the file under `test/unit/`; **Module** the source under `src/`.

| Feature                                                       | Status | Spec | Module |
| ------------------------------------------------------------- | :----: | ---- | ------ |
| Date mask parsing (`parseFormat`): part order, multi-char / trailing literals, bidi marks, `maxLength` | ✓ | `date-format.test.ts` | `date-format.ts` |
| Typed / value date text (`parseDateText`): mask order, ISO, real dates only, 2-digit years | ✓ | `date-format.test.ts` | `date-format.ts` |
| Range text (`findDatePair`): any digit-free separator, mask literals around the pair | ✓ | `date-format.test.ts` | `date-format.ts` |
| Progressive input mask (`computeMaskedValue` / `computeMaskedRangeValue`)       | ✓      | `input-mask.test.ts` | `date-picker-interaction.ts` |
| Rolling year / month ranges, `isSameOrAfterMonth`             | ✓      | `input-mask.test.ts`, `date-validation.test.ts` | `date-picker-rendering.ts`, `date-picker-validation.ts` |
| `normalizeDate`, `formatDateKey`, min / max / weekday / date constraints | ✓ | `date-validation.test.ts` | `date-picker-validation.ts` |
| Ranges over disabled days: enabled / disabled lists, `block` gap, `split` pieces | ✓ | `date-validation.test.ts` | `date-picker-validation.ts` |
| Summary day count across DST (`countDaysInclusive`)           | ✓      | `date-validation.test.ts` | `date-picker-validation.ts` |
| Form value: ISO atoms, value masks (h12 / h24), `serializeFormValue` per mode × format, `toEngineValueText` round trip | ✓ | `form-value.test.ts` | `form-value.ts` |
| Attribute converters (`week-start-day`, `disabled-weekdays`, `disabled-dates`, `rolling-year-range`, pipe lists) | ✓ | `converters.test.ts` | `converters.ts` |
| Default English labels: flat keys, `{ctx.count}` counts       | ✓      | `locales.test.ts` | `date-picker-locales.ts` |

## Not covered (by design)

Nothing at the moment.
