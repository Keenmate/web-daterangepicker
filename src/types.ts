import type {
  ComponentContext, PresentationContext, RenderLoadingCallback, RenderIconCallback, Presentation, ResponsiveMap, ResponsiveCallback, SlotResult,
} from '@keenmate/web-components-core';
import type { ActionEventDetail, ActionItem } from '@keenmate/web-components-core/actions';
import type { LabelsView, TranslateCallback } from '@keenmate/web-components-core/locale';
import type { MessageVariant, Placement } from '@keenmate/web-components-core/positioning';
import type { FormValueSelection } from './form-value';

export type { PresentationContext, Presentation };

/**
 * Base context shared by every callback and every event detail in the public API
 * (core interaction model): the picker's public `controller` facade and its host
 * `element` (both non-enumerable), plus the presentation flags of the open chrome.
 */
export interface PickerContext extends ComponentContext<DateRangePickerController>, PresentationContext {}

/**
 * The values every RENDER / display callback's `ctx` carries on top of {@link PickerContext} — the
 * day callbacks (`renderDayCallback`, `renderDayContentCallback`, `getDayTooltipCallback`,
 * `getBadgeTooltipCallback`, `getDateMetadataCallback` — {@link DayContext}), `getMonthHeaderCallback`,
 * `getUnifiedHeaderCallback` and `renderSummaryCallback`. A change of any value here (`labels` /
 * `translateCallback` / the page-wide locale, `isReadonly`, the effective disabled state) re-runs the
 * rendered callbacks in place — the selection, the visible months and an open calendar are kept.
 */
export interface PickerRenderContext extends PickerContext {
  /**
   * The UI labels as core `LabelsView`: `ctx.labels.text(key, params)` (plain text) /
   * `ctx.labels.html(key, params)` (escaped for innerHTML) — the full chain (instance `labels`,
   * the element's and the page-wide `translateCallback`, page-wide labels, English), numbers
   * locale-formatted.
   */
  labels: LabelsView<DateRangePickerLabels>;
  /** Read-only (`isReadonly` / `readonly`): the user can't change the value. */
  isReadonly: boolean;
  /** The component's effective disabled state (`isDisabled`, or a disabled `<fieldset>`) — not a day's (`isDayDisabled`). */
  isDisabled: boolean;
}

/**
 * Options for {@link DateRangePickerController.showMessage} — passed to core `createMessage` (SPEC §12.36).
 * `MessageVariant` (`info` | `success` | `warning` | `danger`) is core's; each maps to a
 * `.drp__message--{variant}` theming hook.
 */
export interface ShowMessageOptions {
  /** The tone (`.drp__message--<variant>`). Default `info`. */
  variant?: MessageVariant;
  /** Auto-hide after this many ms; omit / 0 to keep it until dismissed. */
  autoHideMs?: number;
  /**
   * Buttons after the text (action items, like `action-buttons`; `text` / `tooltip` are plain text). A click
   * runs the action pipeline (`beforeActionCallback` → item `onClick` → built-in → the `action` event with
   * `source: 'message'`), then hides the message.
   */
  actions?: readonly DateRangePickerActionItem[] | null;
  /** The user can close it with the ✕. `false` = no ✕: it leaves through `hideMessage()`, `autoHideMs` or an action. Default `true`. */
  isDismissible?: boolean;
}

/**
 * The picker's public facade — `el.controller`, and `controller` on every callback
 * context and event detail. A stable surface for reading the selection and driving
 * the picker; the internal engine is not part of the public API.
 */
export interface DateRangePickerController {
  // ── read current selection (read-only mirrors of the element's properties) ──
  /** The selected date (single mode), or null. */
  readonly selectedDate: Date | null;
  /** The selected dates (multiple mode). */
  readonly selectedDates: Date[];
  /** All committed ranges (range mode: one entry for a plain range, N for split / multi-range; multiple mode: its ranges). */
  readonly selectedRanges: DateRange[];
  /** Range start (the outer envelope), or null. */
  readonly selectedStartDate: Date | null;
  /** Range end (the outer envelope), or null. */
  readonly selectedEndDate: Date | null;
  /** The selected time (time / datetime modes), or null. */
  readonly selectedTime: SelectedTime | null;
  /** The composed Date when the picker has time semantics (datetime mode), or null. */
  readonly selectedDatetime: Date | null;
  /** Whether the calendar popover is currently open (floating/modal modes). */
  readonly isOpen: boolean;

  // ── mutate the selection ────────────────────────────────────────────────
  /** Select today (and the current time in datetime mode). */
  selectToday(): void;
  /** Select the current time (time / datetime modes). */
  selectNow(): void;
  /** Clear the current selection. */
  clearSelection(): void;
  /** Commit the staged selection (what Apply does; the app's call in `commit-mode="manual"`). */
  commit(): void;

  // ── drive the calendar ──────────────────────────────────────────────────
  open(): void;
  close(): void;
  toggle(): void;
  /** Swap the presentation in place (no rebuild; selection preserved). */
  setPresentation(next: 'floating' | 'modal' | 'fullscreen'): void;
  /** Step the given month column (default: the active column) to the previous month. */
  prevMonth(monthIndex?: number): void;
  /** Step the given month column (default: the active column) to the next month. */
  nextMonth(monthIndex?: number): void;

  // ── locking ─────────────────────────────────────────────────────────────
  lock(aspects?: LockAspect | LockAspect[]): void;
  unlock(aspects?: LockAspect | LockAspect[]): void;

  // ── feedback ────────────────────────────────────────────────────────────
  /**
   * Show a message in the calendar (core `createMessage`). A string is plain TEXT; rich content is an
   * `HTMLElement` (an element inside it with `data-action="custom" data-id="…"` fires the `action` event,
   * `source: 'message'`). Buttons go in `opts.actions`. One message at a time — a new one replaces it.
   */
  showMessage(content: string | HTMLElement, opts?: ShowMessageOptions): void;
  hideMessage(): void;
  showSummary(content: string): void;
  hideSummary(): void;
  showLoader(target?: LoaderTarget): void;
  hideLoader(target?: LoaderTarget): void;
  /** Re-run `getMonthDataCallback` for the visible months (after the backing data changed). */
  reloadMonthData(): Promise<void>;
}

/**
 * Where a loader (spinner) is mounted by showLoader()/hideLoader().
 * - 'calendar' (default): full-calendar overlay
 * - 'message': in-block spinner inside the message area
 * - 'summary': in-block spinner inside the range summary area
 */
export type LoaderTarget = 'calendar' | 'message' | 'summary';

/**
 * A lockable interaction family for the scoped read-only lock (see `lock()` / `unlock()`).
 * Locking freezes user interaction for that aspect while keeping the value readable
 * (unlike `disabled`, which greys the input out). The programmatic API is not gated —
 * only user-driven interaction is.
 *
 * - 'selection'  — day clicks, drag-to-adjust range endpoints, typed input, Today/Now/Clear, time picks
 * - 'navigation' — month nav (`<` / `>`), PageUp/Down, Ctrl+arrows, the rolling year/month selector
 * - 'actions'    — the Apply button and custom / preset action buttons
 * - 'open'       — (re)opening the popover in floating & modal modes; closing stays allowed so a user is never trapped
 *
 * `lock()` with no argument locks every aspect; `lock(aspect | aspect[])` locks a subset.
 */
export type LockAspect = 'selection' | 'navigation' | 'actions' | 'open';

/**
 * What `beforeSelectCallback` returns (core `before*` contract):
 *
 * - nothing (`undefined`) — accept the proposed selection
 * - `false` — reject it; the previous selection is restored. Explain why with
 *   `ctx.controller.showMessage(…)`; in range mode call `ctx.markRangeInvalid()`
 *   first to keep the rejected range visible with error styling.
 * - a `Date` (single) / `DateRange` (range) — accept this adjusted selection instead
 * - a `DateRange[]` (range) — replace the proposal with these N independent ranges
 *   (e.g. the enabled-only pieces of a split selection)
 * - `null` — clear the selection entirely
 */
export type BeforeSelectResult = void | false | null | Date | DateRange | DateRange[];

/**
 * Context of `beforeSelectCallback` — the proposed selection.
 * `date` is populated in single mode, `range` in range mode.
 */
export interface BeforeSelectContext extends PickerContext {
  /** Selection mode this proposal came from */
  mode: 'single' | 'range' | 'multiple';
  /** Proposed date (single mode) */
  date?: Date;
  /**
   * Proposed range (range mode) — the contiguous envelope between the two
   * endpoints the user selected. In split/individual disabled-date handling
   * this envelope may straddle disabled days; see `subRanges` / `enabledDates`.
   */
  range?: DateRange;
  /**
   * Range mode, `disabledDatesHandling` 'split' or 'individual' only: the envelope
   * carved into contiguous enabled-only segments (read-only view).
   */
  subRanges?: DateRange[];
  /** Range mode, split/individual handling: the enabled dates inside the envelope. */
  enabledDates?: Date[];
  /**
   * Range mode: when you return `false`, keep the rejected range visible with
   * error styling (cleared on the next selection attempt) instead of discarding it.
   */
  markRangeInvalid(): void;
}

/**
 * Context of `beforeMonthChangeCallback` and `getMonthDataCallback` — the month
 * being navigated to and the visible date range.
 */
export interface MonthChangeContext extends PickerContext {
  /** Target year (e.g., 2025) */
  year: number;
  /** Target month (0-11, where January = 0) */
  month: number;
  /** Which visible month column is changing (0-based) */
  monthIndex: number;
  /** First date visible in the calendar grid (may be from previous month) */
  firstVisibleDate: Date;
  /** Last date visible in the calendar grid (may be from next month) */
  lastVisibleDate: Date;
}

/** `beforeMonthChangeCallback` result: `false` blocks the navigation; nothing continues. */
export type BeforeMonthChangeResult = void | false;

/**
 * Why the picker is about to scroll on its own (`beforeScrollCallback`):
 * `keyboard` — a keyboard move brings the focused day into view; `open` — opening
 * centres each time roll on its value; `select` — a time pick re-centres a roll whose
 * value went off-screen.
 */
export type DateRangePickerScrollSource = 'keyboard' | 'open' | 'select';

/** How the picker scrolls (core `scrollIntoContainer` options). */
export interface DateRangePickerScrollOptions {
  /** Vertical alignment: `nearest` for a day, `center` for a time roll. */
  block: ScrollLogicalPosition;
  /** Horizontal alignment (`nearest`). */
  inline: ScrollLogicalPosition;
  /** Day: the `--drp-scroll-behavior` token; time roll: `instant` (it must land before the next pick). */
  behavior: ScrollBehavior;
}

/** Context of `beforeScrollCallback` (rulebook D-CA-5 / C-CA-6). */
export interface BeforeScrollContext extends PickerContext {
  /** What scrolls into view: a calendar day, or a time-roll item. */
  target: 'day' | 'time';
  /** The day (00:00 local) — `target: 'day'`; `null` for a time roll. */
  date: Date | null;
  /** The roll / wheel column — `target: 'time'` (`ampm`: the wheel's AM/PM column); `null` for a day. */
  timeField: 'hours' | 'minutes' | 'seconds' | 'ampm' | null;
  /** The roll item's value (hour 0-23 or 1-12, minute, second) — `target: 'time'`; `null` for a day and the `ampm` column. */
  timeValue: number | null;
  /** The element about to be scrolled into view. */
  item: HTMLElement;
  source: DateRangePickerScrollSource;
  /** The container core will scroll (`null` = the page). */
  container: HTMLElement | null;
  /** The options the picker is about to use. */
  options: DateRangePickerScrollOptions;
}

/** `beforeScrollCallback` result: `false` skips this scroll; an options object replaces (part of) the defaults. */
export type BeforeScrollResult = void | false | Partial<DateRangePickerScrollOptions>;

/**
 * Data `getMonthDataCallback` loads for the visible range (sync or async — a
 * loader shows while a Promise is pending).
 */
export interface MonthDataResult {
  /**
   * Metadata for dates in the visible range, keyed `YYYY-MM-DD`. Cached and used
   * instead of calling `getDateMetadataCallback` per date.
   */
  metadata?: Map<string, DayMetadata>;
  /**
   * Header text per month, keyed `YYYY-MM` (0-padded 1-based month, e.g. "2026-01").
   * Takes precedence over `getMonthHeaderCallback`.
   */
  monthHeaders?: Map<string, string>;
}

/** Built-in action names of the footer buttons. */
export type DateRangePickerAction = 'today' | 'now' | 'clear' | 'apply';

/**
 * One footer action button (core `ActionItem`). Built-ins set `action`
 * (`'today'`, `'now'`, `'clear'`, `'apply'`); a custom button omits it and sets
 * `id`. Dynamic fields use `get*Callback(ctx)`; `onClick(detail)` runs first,
 * then the built-in behaviour, then the `action` event (it sees the new state).
 */
export type DateRangePickerActionItem = ActionItem<PickerContext, DateRangePickerAction>;

/**
 * Detail of the `action` event / `onAction` / `beforeActionCallback` / item
 * `onClick`: the picker context plus `action`, `id`, `item`, `source`
 * (`'action-buttons' | 'message' | 'summary' | 'calendar'`), `sourceEvent`,
 * `triggerElement`, `dataset` (the trigger's `data-*`).
 */
export type DateRangePickerActionEventDetail = ActionEventDetail<PickerContext, DateRangePickerAction>;

/**
 * Responsive rules map for `<web-daterangepicker>` (core SPEC §6.7):
 * `{ device?, breakpoint? }`, each axis keyed `mobile` / `tablet` / `desktop` → partial
 * config (`device` = core `classifyDevice`, `breakpoint` = window width; device wins). Set it page-wide (`window.components.responsive`), per tag
 * (`window.components['web-daterangepicker'].responsive`) or per instance
 * (`el.responsive` / the `responsive` JSON attribute).
 */
export type DateRangePickerResponsiveMap = ResponsiveMap<DateRangePickerConfig>;

/** Responsive rules callback for `<web-daterangepicker>` (core SPEC §6.7): context → partial config. */
export type DateRangePickerResponsiveCallback = ResponsiveCallback<DateRangePickerConfig>;

export type PickerMode = 'date' | 'time' | 'datetime';
export type TimeDisplay = 'rolls' | 'clock' | 'wheel' | 'compact';

/**
 * The `<web-daterangepicker>` element's configuration (`el.config`, and every input
 * as a typed property on the element): exactly the input rows — the picker options
 * plus the element-level inputs (form value, input shell, presentation, custom
 * styles). Keys are the inputs' configKeys.
 */
export interface DateRangePickerConfig {
  /**
   * What the picker selects. Default: `single`.
   *
   * - `single` — one date
   * - `range` — a start–end range (two clicks, or drag to adjust)
   * - `multiple` — several individual dates (requires Apply to commit)
   */
  selectionMode?: 'single' | 'range' | 'multiple';
  /**
   * What the picker is selecting. Default: `date`.
   *
   * - `date` — calendar grid only
   * - `time` — time rolls only (hours/minutes + optional seconds/AM-PM), no calendar
   * - `datetime` — calendar grid plus time rolls in a side-by-side popover
   *
   * In v1, `time` and `datetime` only support selectionMode `single`, and
   * `datetime` is incompatible with monthLayout `grid` — both fall back with a console warning.
   */
  pickerMode?: PickerMode;
  /**
   * The SHOWN time text (the input, time / datetime modes) — and what typed / `value` text is
   * parsed with. Tokens: HH/H, hh/h, mm/m, ss/s, a. Default: 'HH:mm'. The submitted form value
   * follows `value-format` / `value-format-mask` (default ISO), independent of this mask.
   */
  timeFormatMask?: string;
  /** Minute (and second) increment for the rolls. Default: 1. */
  timeStep?: number;
  /**
   * Hour numbering for time / datetime modes. Default: derived from timeFormatMask (`h12` if an `a` token is present, else `h24`).
   *
   * - `h24` — 0–23
   * - `h12` — 1–12 with an AM/PM roll
   */
  hourCycle?: 'h12' | 'h24';
  /** Show a third roll for seconds. Default: derived from timeFormatMask (true if `s` token present). */
  isSecondsShown?: boolean;
  /** Show a "Now" button in time/datetime modes (parallel to isTodayButtonShown). Default: true. Ignored in date mode. */
  isNowButtonShown?: boolean;
  /**
   * Which UI to use for picking the time portion (time / datetime modes). Default: `rolls`. Ignored when pickerMode is `date`.
   *
   * - `rolls` — scrollable rolling lists for hours/minutes/seconds/AM-PM.
   * - `clock` — Material-style two-step clock face (hours then minutes). h24 uses a dual ring (outer 1-12, inner 13-24). Seconds are ignored and `time-step` must divide 60 evenly; non-divisor steps fall back to 1 with a console warning.
   * - `wheel` — iOS-style barrel/wheel picker. Snap-scroll columns for hours, minutes, (optional seconds), and AM/PM (h12 only) with a centered selection band and top/bottom fade gradients. Supports any `time-step`. Click any visible row to center it.
   * - `compact` — iOS 14+ pill picker. Tappable HH and MM (and optional SS) pills with a ':' separator; tap a pill to type a value directly. Optional AM/PM toggle (h12). Calmest of the four — basically inline numeric inputs styled as pills.
   */
  timeDisplay?: TimeDisplay;
  /** Floating-UI placement for the popover (e.g. 'bottom-start', 'top-end'). Default: 'bottom-start', flipping/shifting on viewport overflow. */
  calendarPlacement?: Placement | null;
  /** Number of month columns shown side by side. Default: 1. */
  visibleMonthCount?: number;
  /**
   * The SHOWN date text (the input) — and what typed / `value` text is parsed with. Tokens:
   * YYYY/YY, MM/M, DD/D with any separators (any literal text before / between / after them,
   * e.g. `DD. MM. YYYY`). Unset (`null`) = the locale's own format through core `/locale`:
   * the page-wide `window.components.locale.dateFormat` when set, else derived from `Intl` for
   * the effective locale (`cs` → `DD. MM. YYYY`, `en-US` → `MM/DD/YYYY`, `en-GB` → `DD/MM/YYYY`).
   * The submitted form value follows `value-format` / `value-format-mask` (default ISO),
   * independent of this mask.
   */
  dateFormatMask?: string | null;
  /**
   * When the calendar opens. Default: `focus`.
   *
   * - `focus` — when the input receives focus (Tab, a `<label>` click) or is pressed / clicked
   *   (also re-opens a closed calendar while the input keeps focus)
   * - `typing` — once the user types into the input, or on a click on the input's calendar icon
   *   (an explicit gesture; focus and a press on the input don't open it)
   * - `manual` — only deliberate acts (`open()` / `toggle()` / `isOpen = true`, ↓ / Alt+↓ in the
   *   input); the calendar icon is hidden
   *
   * The same name as web-multiselect's `openTrigger` (one name for "what opens the popup").
   */
  openTrigger?: 'focus' | 'typing' | 'manual';
  /**
   * Scope the "one overlay open at a time" coordination to a named group. Overlays
   * (datepickers, multiselects, external popovers) sharing a group dismiss each other
   * when one opens; different groups are independent. Unset = the default (ungrouped)
   * group, in which every ungrouped overlay coordinates.
   */
  overlayGroup?: string;
  /**
   * Where the calendar lives. Default: `floating`.
   *
   * - `inline` — rendered as a static block (no input, always open)
   * - `floating` — opens from the input; HOW it opens (anchored popover, centered
   *   modal, phone full-screen sheet) is the runtime presentation — the element's
   *   `presentation` input, or `engine.setPresentation()` on a
   *   standalone engine (starts as `floating`).
   */
  positioningMode?: 'inline' | 'floating';

  /**
   * Phone full-screen overlay: focus the input on open (pops the soft keyboard).
   * Default `false` — the sheet opens with the calendar visible, keyboard closed.
   * Only affects the `fullscreen` presentation.
   */
  shouldFullscreenAutofocus?: boolean;

  /**
   * In the phone full-screen overlay, relocate the date input into the header so
   * it's visible and typeable above the sheet (the offscreen trigger field would
   * otherwise sit behind the fixed sheet). Gets `inputmode="numeric"` so the phone
   * shows a digits keypad — the input mask supplies the separators, so no `/`/`.`
   * key is needed. Default `false`. Only affects the `fullscreen` presentation;
   * takes over the header row, so the `headers.fullscreen` label is not shown alongside it.
   */
  isFullscreenInputShown?: boolean;

  /**
   * How a selection is COMMITTED (written to the input, `select` / `change` fired).
   * Closing is a separate axis — see `shouldCloseOnSelect`, `shouldCloseOnOutsideClick`,
   * `shouldCloseOnScroll`. Default: `selection` for date mode; `apply` for time/datetime
   * and multiple mode.
   *
   * - `selection` — a completed pick (single click, range completion, drag-adjust) is
   *   written immediately. Closes on it unless `shouldCloseOnSelect: false`.
   * - `apply` — render an Apply button; picks are staged until it's clicked, which
   *   commits the value and closes.
   * - `manual` — picks are only STAGED; nothing is written until the app calls
   *   `commit()` (e.g. from a custom action button). No built-in Apply button.
   *
   * In `apply` / `manual`, a staged change (a pick, a typed date, a clear) is discarded —
   * selection and text back to the committed value, no `change` — on closing without
   * `commit()` (`close()`, Escape, outside click), on Escape in the input with the calendar
   * closed, and when the focus leaves the field (the input + its calendar and the calendar's
   * controls; a click whose own handler calls `commit()` runs first).
   */
  commitMode?: 'selection' | 'apply' | 'manual';

  /**
   * Close the calendar when a pick completes in `commitMode: 'selection'`. Default `true`.
   * `false` keeps it open to adjust — the value is still written on every pick (the
   * booking.com flow). No effect in `apply` / `manual` (Apply / the app closes).
   */
  shouldCloseOnSelect?: boolean;

  /**
   * Close the floating calendar on a click outside it (and the modal on a backdrop
   * click). Default `true` — `false` when `commitMode` is `manual` unless set explicitly.
   * A staged pick is discarded on close. Escape and `close()` always close.
   */
  shouldCloseOnOutsideClick?: boolean | null;

  /**
   * Controls whether the calendar closes when user scrolls the page (floating mode only)
   * - true: Close on scroll (default)
   * - false: Keep open on scroll
   *
   * Note: Even when true, scroll won't close if:
   * - The selection is staged pending Apply (commitMode: 'apply')
   * - A message is currently visible (validation error, etc.)
   */
  shouldCloseOnScroll?: boolean;

  // Calendar layout
  /**
   * How multiple months are arranged. Default: `horizontal`.
   *
   * - `horizontal` — a flex row of month columns
   * - `grid` — a CSS grid (see gridRows / gridColumns)
   */
  monthLayout?: 'horizontal' | 'grid';
  /** Number of rows when monthLayout is 'grid' (e.g. 2 for a 2×3 grid). */
  gridRows?: number;
  /** Number of columns when monthLayout is 'grid' (e.g. 3 for a 2×3 grid). */
  gridColumns?: number;
  /** Show a single navigation header above all months (multi-month calendars); individual month headers become plain month/year text. Default: false. */
  isUnifiedNavigationEnabled?: boolean;
  /**
   * Which month column serves as the anchor for unified navigation (0-based index)
   * Default: 0 (first month)
   *
   * Example: For a 3×3 grid (9 months), set to 4 to use the center month as anchor
   * When navigating, the anchor month moves and all other months are calculated relative to it
   *
   * Only applies when isUnifiedNavigationEnabled is true
   */
  unifiedNavigationAnchorIndex?: number;
  /**
   * When true, clicking the unified header range display shows month/year selector
   * Default: false (header is static text only)
   *
   * Only applies when isUnifiedNavigationEnabled is true
   */
  isUnifiedHeaderInteractive?: boolean;

  // Week start configuration
  /**
   * First day of the week. Default: `auto`.
   *
   * - `auto` — detect from the active locale
   * - `0`–`6` — fixed day, where 0 = Sunday, 1 = Monday … 6 = Saturday
   */
  weekStartDay?: 'auto' | 0 | 1 | 2 | 3 | 4 | 5 | 6;

  // Date restrictions
  /** Earliest selectable date (Date or ISO string). Dates before it are disabled. */
  minDate?: Date | string;
  /** Latest selectable date (Date or ISO string). Dates after it are disabled. */
  maxDate?: Date | string;
  /** Specific dates to disable (array of Date or ISO strings). */
  disabledDates?: (Date | string)[];
  /** Weekdays to disable, by day-of-week number (0 = Sunday … 6 = Saturday). */
  disabledWeekdays?: number[];

  // Initial display date
  /** Month/date to show when the calendar first opens. If unset, uses today (or minDate when constrained). */
  initialDate?: Date | string;

  // Rolling selector configuration
  /**
   * Years offered by the rolling year selector (and the navigable year span): "2024" (one year),
   * "2022-2026" (absolute), "-5:+5" (signed sides relative to TODAY's year) or mixed "2020:+2".
   * Default: the shown year ± 1 (or the minDate / maxDate years). A malformed spec is ignored.
   */
  rollingYearRange?: string;
  /** Month range for the rolling month selector, format "MM-MM". Examples: "01-12" (all), "06-08" (summer). Default: "01-12". */
  rollingMonthRange?: string;

  // Special dates (holidays, events, etc.)
  specialDates?: DecoratedDate[];

  // Property mapping for specialDates array items
  // Specify which properties in your data objects map to DayMetadata fields
  // If not specified, defaults to DayMetadata property names
  /** Which property in your specialDates objects holds the date value. Default: 'date'. */
  dateMember?: string;
  /** Which property holds the badge text. Default: 'badgeText'. */
  badgeTextMember?: string;
  /** Which property holds the badge CSS class. Default: 'badgeClass'. */
  badgeClassMember?: string;
  /** Which property holds the day-cell CSS class. Default: 'dayClass'. */
  dayClassMember?: string;
  /** Which property holds the badge tooltip. Default: 'badgeTooltip'. */
  badgeTooltipMember?: string;
  /** Which property holds the day-cell tooltip. Default: 'dayTooltip'. */
  dayTooltipMember?: string;
  /** Which property holds the disabled flag. Default: 'isDayDisabled'. */
  isDayDisabledMember?: string;

  // Advanced callbacks
  getDateMetadataCallback?: (ctx: DayContext) => DayMetadata | null; // Custom styling/labels

  // Custom rendering
  /** Return a CSS string injected into the Shadow DOM (e.g. classes used by renderDayCallback). */
  getCustomStylesCallback?: ((ctx: PickerContext) => string | null) | null;

  /**
   * Full replacement of a day cell's content (core `renderSlot`). The result:
   * - a `string` → HTML (the cell's content);
   * - a `Node` (element, fragment) → mounted as the content;
   * - `null` / `undefined` → the default (the day number);
   * - `false` → hidden: the cell stays (clickable), its content is empty.
   *
   * SECURITY: a string is inserted as HTML without escaping — sanitize user-controlled data
   * interpolated into it, or return a Node when content depends on untrusted input.
   */
  renderDayCallback?: (data: DayContext) => SlotResult;

  /**
   * Augmentation — content added after the day number (in a `.drp__day-extra` box,
   * `display: contents`; core `renderSlot`). The result:
   * - a `string` → HTML, added after the number;
   * - a `Node` (element, fragment) → mounted after the number;
   * - `null` / `undefined` → the default (the day number only);
   * - `false` → hidden: the cell stays, its content (number included) is empty.
   *
   * SECURITY: same caveat as renderDayCallback — a string is inserted unescaped.
   */
  renderDayContentCallback?: (data: DayContext) => SlotResult;

  // Tooltips (HTML support)
  /** Return HTML for the badge hover tooltip (overrides DayMetadata.badgeTooltip); null keeps the default. */
  getBadgeTooltipCallback?: (ctx: DayContext) => string | null;
  /** Return HTML for the day-cell hover tooltip (overrides DayMetadata.dayTooltip); null keeps the default. */
  getDayTooltipCallback?: (ctx: DayContext) => string | null;

  /**
   * How a range that spans disabled dates is handled.
   *
   * - 'allow' (default): allow ranges over disabled dates
   * - 'prevent': block selections that cross disabled dates
   * - 'block': snap selection to the last enabled date before the disabled gap
   * - 'split': return multiple ranges split by disabled dates (event formatting only)
   * - 'individual': return a flat array of enabled dates (event formatting only)
   */
  disabledDatesHandling?: 'allow' | 'prevent' | 'block' | 'split' | 'individual';

  /** Highlight disabled dates that fall inside a selected range. Default: true; set false to highlight only enabled dates. */
  shouldHighlightDisabledInRange?: boolean;

  // Action button configuration
  /**
   * Footer action buttons. Unset → the built-ins for the mode (today / now / clear /
   * apply). Strings are built-in shorthand: `['today', { id: 'next-week', text: '+7d' }]`.
   */
  actionButtons?: (DateRangePickerActionItem | DateRangePickerAction)[];

  /**
   * Runs before any action button (or HTML `data-action` trigger) does anything —
   * `false` cancels: no `onClick`, no `action` event, no built-in. May be async
   * (the button is busy meanwhile).
   */
  beforeActionCallback?: (detail: DateRangePickerActionEventDetail) => void | false | Promise<void | false>;

  /** Show Today button (default: true) */
  isTodayButtonShown?: boolean;

  /** Show Clear button (default: true) */
  isClearButtonShown?: boolean;

  /** Show selection summary (range mode only — days/nights count). Default: true. Set to false to omit the summary block entirely. */
  isSummaryShown?: boolean;

  // Internationalization
  /** Locale (BCP-47) for the shown date format, `Intl` month / weekday names, the `auto` week start and `{ctx.count}` numbers. Unset / `null` (default; `'auto'` = unset) = the page-wide `window.components.locale`, else the browser language. UI strings are `labels`. */
  locale?: string | null;
  /** UI strings (partial; English defaults for the rest). See {@link DateRangePickerLabels}. */
  labels?: Partial<DateRangePickerLabels> | null;

  /**
   * This picker's own label translator (core `/locale`, SPEC §12.24): asked for every label key the
   * instance `labels` did not set, BEFORE the page-wide `window.components.locale.translateCallback`.
   * `ctx` = `{ component, key, template, params, locale }` (`key` is the full key); return a string, or
   * `null` / `undefined` = not mine (the page-wide callback, then the page dictionary / English).
   */
  translateCallback?: TranslateCallback | null;

  /** Custom month names (exactly 12, index 0 = January). Overrides locale names. Example: ['Jan', … , 'Dec']. */
  monthNames?: string[];
  /** Custom weekday names (exactly 7, index 0 = Sunday … 6 = Saturday, always — weekStartDay only rotates the display). Overrides locale names. */
  weekdayNames?: string[];

  /**
   * Render the range summary (receives all selection data; core `renderSlot`). The result:
   * - a `string` → HTML (the summary's content);
   * - a `Node` (element, fragment) → mounted as the content;
   * - `null` / `undefined` → the default (`N days, N nights`);
   * - `false` → hidden: no summary block.
   *
   * SECURITY: a string is inserted as HTML without escaping — sanitize user-controlled data.
   */
  renderSummaryCallback?: (ctx: SummaryContext) => SlotResult;

  /**
   * Draw every loader of this picker (`showLoader()` targets and the automatic one
   * around async callbacks) — beats the page-wide
   * `window.components.renderLoadingCallback`. Fill `ctx.containerElement`
   * (`ctx.context` = `'calendar' | 'message' | 'summary'`); optionally return a
   * cleanup. Unset = the page hook, else the default `.drp__loader` (SPEC §12.14 of core).
   */
  renderLoadingCallback?: RenderLoadingCallback | null;

  /**
   * Map an action item's `icon` name to markup (core `renderIcon`, SPEC §12.33): asked
   * after the built-in names (`check`, `close`, … — reserved, never sent here) and before
   * the page-wide `window.components.renderIconCallback`. Return markup, `''` for no icon,
   * or `null` / `undefined` for "not mine" (the page hook, then the icon-font / text rules
   * decide). `ctx.item` is the action item; the drp's own icon names (see {@link DateRangePickerIconName}) come
   * with no extras.
   */
  renderIconCallback?: RenderIconCallback | null;

  /**
   * Icon overrides by name (core `renderIcon`, SPEC §12.33) — like `labels`, for icons. See
   * {@link DateRangePickerIconName}. Read off the host element (`el.icons`) by core `renderIcon`.
   */
  icons?: DateRangePickerIcons | null;

  /**
   * Callback to customize unified header range display text
   *
   * @param data - Contains first month, last month, anchor month, and month names
   * @returns HTML string to display in unified header
   *
   * @example Display only anchor month
   * getUnifiedHeaderCallback: ({ anchorMonth, monthNames }) => {
   *   return `${monthNames[anchorMonth.getMonth()]} ${anchorMonth.getFullYear()}`;
   *   // Returns: "May 2025" for 3×3 grid with anchor index 4
   * }
   *
   * @example Display full range
   * getUnifiedHeaderCallback: ({ firstMonth, lastMonth, monthNames }) => {
   *   return `${monthNames[firstMonth.getMonth()]} - ${monthNames[lastMonth.getMonth()]} ${lastMonth.getFullYear()}`;
   *   // Returns: "Jan - Sep 2025"
   * }
   *
   * The value is set as plain text (`textContent`).
   */
  getUnifiedHeaderCallback?: (ctx: UnifiedHeaderContext) => string;

  /**
   * Callback to customize individual month header display text
   *
   * @param data - Contains the month being displayed and localized info
   * @returns String to display in month header
   *
   * Priority order for month headers:
   * 1. monthHeaders from getMonthDataCallback (if key exists)
   * 2. getMonthHeaderCallback (if defined)
   * 3. Default: "${monthName} ${year}"
   *
   * @example Display room availability
   * getMonthHeaderCallback: ({ month, monthName, year }) => {
   *   const key = `${year}-${String(month.getMonth()).padStart(2, '0')}`;
   *   const rooms = roomAvailability[key] || 0;
   *   return `${monthName} ${year} (${rooms} rooms)`;
   * }
   */
  getMonthHeaderCallback?: (ctx: MonthHeaderContext) => string;

  /**
   * Runs BEFORE a date selection is finalized (single or range mode), after local
   * validation (disabled dates, min/max) passed. Sync or async — a loader shows
   * while it's pending. See {@link BeforeSelectResult} for the return contract.
   *
   * @example Reject with a message
   * beforeSelectCallback: async (ctx) => {
   *   const { available } = await (await fetch(`/api/check/${ctx.date.toISOString()}`)).json();
   *   if (!available) { ctx.controller.showMessage('Date unavailable', { variant: 'danger' }); return false; }
   * }
   *
   * @example Range — max 7 nights, keep the attempt visible
   * beforeSelectCallback: (ctx) => {
   *   const nights = Math.round((ctx.range.end - ctx.range.start) / 864e5);
   *   if (nights > 7) {
   *     ctx.markRangeInvalid();
   *     ctx.controller.showMessage('Maximum 7 nights allowed', { variant: 'danger' });
   *     return false;
   *   }
   * }
   */
  beforeSelectCallback?: (ctx: BeforeSelectContext) => BeforeSelectResult | Promise<BeforeSelectResult>;

  /**
   * Runs BEFORE month navigation (not on the initial open). `false` blocks the
   * navigation. Sync or async — a loader shows while a Promise is pending.
   */
  beforeMonthChangeCallback?: (ctx: MonthChangeContext) => BeforeMonthChangeResult | Promise<BeforeMonthChangeResult>;

  /**
   * Runs before every scroll the picker does on its own — a keyboard move bringing the
   * focused day into view (`source: 'keyboard'`), a time roll or wheel column centring its
   * value on open (`'open'`), after a pick or a wheel row click (`'select'`). Synchronous.
   * `false` skips that scroll; an options object (`block` / `inline` / `behavior`) replaces
   * the defaults. A wheel column's scroll position IS its value (skipping leaves the centred row).
   */
  beforeScrollCallback?: (ctx: BeforeScrollContext) => BeforeScrollResult;

  /**
   * Load data for the visible range — on the initial open and after every accepted
   * month navigation (per column, or once for the whole grid in unified navigation).
   * Sync or async; a loader shows while a Promise is pending.
   *
   * @example Hotel availability — one request per visible range
   * getMonthDataCallback: async ({ firstVisibleDate, lastVisibleDate }) => {
   *   const days = await (await fetch(`/api/availability?from=${firstVisibleDate.toISOString()}&to=${lastVisibleDate.toISOString()}`)).json();
   *   return { metadata: new Map(days.map(d => [d.date, { isDayDisabled: d.available === 0, badgeText: `$${d.price}` }])) };
   * }
   */
  getMonthDataCallback?: (ctx: MonthChangeContext) => MonthDataResult | null | void | Promise<MonthDataResult | null | void>;

  // ── Element-level inputs (not passed to the internal engine) ──
  /** How a `floating` picker opens: `auto` (device ladder) | `floating` | `modal` | `fullscreen`. */
  presentation?: Presentation;
  /** The initial / default value (the `value` attribute). */
  defaultValue?: string | null;
  placeholder?: string | null;
  isDisabled?: boolean;
  isReadonly?: boolean;
  /** Required (`required` attribute): no complete value → `validity.valueMissing` (core SPEC §6.6). */
  isRequired?: boolean;
  name?: string | null;
  valueFormat?: 'text' | 'json' | 'array';
  valueFormatMask?: string | null;
  valueSeparator?: string | null;
  getValueFormatCallback?: ((ctx: FormValueSelection & PickerContext) => string) | null;
  placeholderFormatMask?: string | null;
  placeholderTimeFormatMask?: string | null;
  customStyles?: string | null;
}

/** Element-level inputs the internal engine does not take. */
type ElementOnlyInput = 'presentation' | 'defaultValue' | 'placeholder' | 'isDisabled' | 'isReadonly' | 'isRequired'
  | 'name' | 'valueFormat' | 'valueFormatMask' | 'valueSeparator' | 'getValueFormatCallback'
  | 'placeholderFormatMask' | 'placeholderTimeFormatMask' | 'customStyles';

/**
 * INTERNAL (not exported from the package): the engine's options — the picker inputs
 * plus the wiring the element sets itself (event bridges, host, controller, writing
 * direction, mount container).
 */
export interface DatePickerOptions extends Omit<DateRangePickerConfig, ElementOnlyInput> {
  /**
   * Engine-level twin of the `change` event (the element bridges it): a selection was
   * committed. Receives the {@link ChangeEventDetail} — the same object `change` carries.
   */
  onChange?: (detail: ChangeEventDetail) => void;
  /** Engine-level twin of the `action` event (the element bridges it). */
  onAction?: (detail: DateRangePickerActionEventDetail) => void;
  /** Engine-level twin of the `month-change` event (the element bridges it). */
  onMonthChange?: (detail: MonthChangeEventDetail) => void;
  /** Engine-level twin of the `open` event: the calendar popover opened (floating / modal). */
  onOpen?: (detail: OpenEventDetail) => void;
  /** Engine-level twin of the `close` event: the calendar popover closed (any reason). */
  onClose?: (detail: CloseEventDetail) => void;
  /**
   * Internal: a change staged for `commit()` was discarded (close without commit,
   * Escape, focus left the field) — the input text was rewritten programmatically.
   * The element refreshes its ✕ from it.
   */
  onDiscard?: () => void;
  /**
   * Internal: the host element and its controller, so contexts and details carry
   * them. Set by `<web-daterangepicker>`; a standalone engine falls back to its
   * input / calendar element and its own controller.
   */
  hostElement?: HTMLElement;
  controller?: DateRangePickerController;
  /**
   * Internal: whether the picker is laid out right-to-left (the element passes core's
   * `isRtl`). ArrowLeft / ArrowRight (and Ctrl+arrows) follow the visual direction.
   */
  isRtl: () => boolean;
  /** Internal: where the calendar mounts (the element's shadow root). */
  container: HTMLElement;
}

/**
 * The picker's own icon names — the keys of the `icons` input (core `renderIcon`, SPEC §12.33, rulebook C-CA-42):
 * - `prevMonth` / `nextMonth` — the month navigation arrows (per-month headers and the unified header)
 * - `clearSelection` — the ✕ inside the input (clears the selection)
 * - `calendar` — the calendar icon at the input's inline end (after the ✕; decorative, clicks go to the input)
 * - `closeMessage` — the × closing the message bar (`showMessage`)
 *
 * The defaults are glyphs masked from the `--drp-icon-chevron` (rotated per direction, mirrored in RTL) and
 * `--drp-icon-clear` / `--drp-icon-calendar` tokens; `closeMessage` is the text `×`. A replacement is drawn as is (no rotation, no RTL mirroring).
 */
export type DateRangePickerIconName = 'prevMonth' | 'nextMonth' | 'clearSelection' | 'calendar' | 'closeMessage';

/**
 * The `icons` input: icon overrides by name ({@link DateRangePickerIconName}) → an icon string (markup, a core
 * built-in name such as `chevron`, icon-font classes such as `fa-solid fa-chevron-left`, or text). Partial — an
 * unmapped name keeps the drp glyph. The map also applies to action-button `icon` strings. Property (object) or JSON
 * attribute (`icons='{"prevMonth":"fa-solid fa-chevron-left"}'`).
 */
export type DateRangePickerIcons = Partial<Record<DateRangePickerIconName, string>>;

/**
 * The UI strings (`labels` input; English defaults, set any subset). A dynamic text passes its
 * context as `{ ctx }` (rulebook D-NC-24), so its template reads `{ctx.<path>}` — numbers
 * locale-formatted, values escaped in HTML texts; a `translateCallback` gets the context raw as
 * `params.ctx`. `ctx.count` is the number the text's noun agrees with (plurals belong to the app's
 * i18n library: `i18next.t(key, { ...params, count: params.ctx?.count })`). Month / weekday names
 * come from `Intl` (`locale`).
 */
export interface DateRangePickerLabels {
  /** Built-in action buttons (footer captions). */
  'buttons.today': string;
  'buttons.clear': string;
  'buttons.apply': string;
  'buttons.now': string;
  /** The input's ✕ clear button (`show-clear-button`), its ARIA label. */
  'ariaLabels.clear': string;
  /** The ✕ that closes the full-screen sheet / a message, its ARIA label. */
  'ariaLabels.close': string;

  /** Range summary: the hover/drag preview prefix. */
  'labels.preview': string;
  /** Range summary: the day count. Context: `SummaryLabelContext` (`ctx.count` = `ctx.days`). Default `Days: {ctx.count}`. */
  'labels.days': string;
  /** Range summary: the night count. Context: `SummaryLabelContext` (`ctx.count` = `ctx.nights`). Default `Nights: {ctx.count}`. */
  'labels.nights': string;
  /** The input text in multiple mode. Context: `SelectionCountContext` (`ctx.count` = dates + ranges). Default `{ctx.count} selected`. */
  'labels.selectionCount': string;

  /** Time picker (pickerMode `time` / `datetime`): the section caption, AM / PM, the column captions. */
  'labels.time': string;
  'labels.am': string;
  'labels.pm': string;
  'labels.hours': string;
  'labels.minutes': string;
  'labels.seconds': string;

  /** Heading in the phone full-screen sheet beside the ✕; empty = no heading. */
  'headers.fullscreen': string;

  /** Validation message when `getValueFormatCallback` throws (the host turns invalid). */
  'errors.valueFormat': string;
  /** Validation message while `required` and there is no complete value (`validity.valueMissing`) — one key for
   *  every mode: no date (single), no complete range (a half-picked range counts as empty), no time. */
  'errors.required': string;

  /** Accessible label of every loader (`showLoader()`, async callbacks) — its `aria-label`. */
  'ariaLabels.loading': string;
}

export interface DateRange {
  start: Date;
  end: Date;
}

export interface FormatOptions {
  format: string;
  /** The typeable separator key (first visible character between the first two parts), e.g. `.` for `DD. MM. YYYY`. */
  separator: string;
  /** Literal text before the first part, between parts 1–2, between parts 2–3, and after the last part. */
  literals: [string, string, string, string];
  parts: {
    year?: { index: number; length: number };
    month?: { index: number; length: number };
    day?: { index: number; length: number };
  };
  maxLength: number;
}

/**
 * Per-field time selection state for the time picker.
 *
 * Each field is independently nullable so we can distinguish "user committed
 * this value" from "still defaulted". `hour` is stored as 0-23 (canonical, mode-
 * independent). `ampm` is a separate commit-flag-with-value used only for the
 * AM/PM roll highlight in h12 mode; its half is always derivable from `hour`.
 */
export interface SelectedTime {
  hour: number | null;       // 0-23
  minute: number | null;     // 0-59
  second: number | null;     // 0-59
  ampm: 'am' | 'pm' | null;  // h12 mode only; UI commit flag
}

/**
 * Parsed time format mask, parallel to FormatOptions for the date side.
 * Used by time/datetime modes. Tokens recognised: HH/H (24h), hh/h (12h), mm/m, ss/s, a (am/pm).
 */
export interface TimeFormatOptions {
  format: string;
  separator: string;
  parts: {
    hours?: { index: number; length: number };
    minutes?: { index: number; length: number };
    seconds?: { index: number; length: number };
    ampm?: { index: number };
  };
  is12Hour: boolean;
  hasSeconds: boolean;
}

/**
 * One visible month column. `month`/`year` identify it; `firstDate`/`lastDate`
 * are the month's own boundaries; `gridStart`/`gridEnd` are the first/last cells
 * actually rendered in this column's 6-week grid (may spill into adjacent months).
 */
export interface MonthDisplay {
  /** 0-based month (Date.getMonth() semantics) */
  month: number;
  /** full year, e.g. 2026 */
  year: number;
  /** first day of the month (day 1, 00:00 local) */
  firstDate: Date;
  /** last day of the month (day 28–31, 00:00 local) */
  lastDate: Date;
  /** first visible grid cell of this column (may be from the previous month) */
  gridStart: Date;
  /** last visible grid cell of this column (may be from the next month) */
  gridEnd: Date;
}

/**
 * Detail of the `change` event and of `onChange` — a committed selection.
 */
export interface ChangeEventDetail extends PickerContext {
  date?: Date;
  dateRange?: DateRange | null;
  formattedValue: string;

  // For 'allow' mode - arrays of enabled/disabled dates in range
  enabledDates?: Date[];
  disabledDates?: Date[];

  // For 'split' mode - multiple valid ranges
  dateRanges?: DateRange[];

  // For 'individual' mode - flat array of dates
  dates?: Date[];

  // Helper methods for 'allow' mode
  getEnabledDateCount?: () => number;
  getTotalDays?: () => number;
}

/** Detail of the `month-change` event / `onMonthChange` — after the visible months changed. */
export interface MonthChangeEventDetail extends PickerContext {
  /** The column that navigated (the anchor column in unified navigation). */
  monthIndex: number;
  /** That column's new year / month (0-11). */
  year: number;
  month: number;
  /** Every visible column, in order. */
  visibleMonths: { year: number; month: number }[];
}

/**
 * Detail of the `value-format-error` event / `onValueFormatError` — `getValueFormatCallback`
 * threw: the form field(s) now submit `''` and the host is invalid until the next
 * successful format.
 */
export interface ValueFormatErrorEventDetail extends PickerContext {
  /** What the callback threw. */
  error: unknown;
  /** The selection it was asked to format (the callback's ISO snapshot). */
  value: FormValueSelection;
}

/** Detail of the `ready` event / `onReady` — just the context. */
export interface ReadyEventDetail extends PickerContext {}

/** Detail of the `open` event / `onOpen` — the calendar opened. Context only. */
export interface OpenEventDetail extends PickerContext {}

/** Detail of the `close` event / `onClose` — the calendar closed. Context only. */
export interface CloseEventDetail extends PickerContext {}

// Generic type for specialDates array items
// Users can pass their own data structures and use *Member properties to map fields
export type DecoratedDate = Record<string, any>;

export interface DayMetadata {
  isDayDisabled?: boolean;   // Override disabled state for this date — on every path (keyboard, selection, range gaps)
  badgeClass?: string;       // CSS class applied to badge cell
  dayClass?: string;         // CSS class applied to day cell
  badgeText?: string;        // Text displayed in badge row above day numbers
  badgeTooltip?: string;     // Plain text hover tooltip for badge cell
  dayTooltip?: string;       // Plain text hover tooltip for day cell
}

export interface SummaryContext extends PickerRenderContext {
  // Basic counts
  days: number;           // Total days selected
  nights: number;         // Total nights (days - 1)

  // Simple range (when disabledDatesHandling is 'allow' or 'block')
  startDate: Date | null;
  endDate: Date | null;

  // Multiple ranges (when disabledDatesHandling is 'split')
  dateRanges?: DateRange[];

  // Individual dates (when disabledDatesHandling is 'individual' or 'split')
  dates?: Date[];

  // For 'allow' mode - breakdown of enabled vs disabled
  enabledDates?: Date[];
  disabledDates?: Date[];

  // Context
  selectionMode: 'single' | 'range' | 'multiple';
  disabledDatesHandling?: 'allow' | 'prevent' | 'block' | 'split' | 'individual';
  // `labels` / `isReadonly` / `isDisabled` come from PickerRenderContext — e.g.
  // `ctx.labels.html('labels.days', { ctx: { ...ctx, count: ctx.days } })`.

  // Preview flag (true when dragging)
  isPreview?: boolean;
}

/**
 * Label context of `labels.days` / `labels.nights` — the range summary's `SummaryContext` (what
 * `renderSummaryCallback` gets) plus `count`.
 */
export interface SummaryLabelContext extends SummaryContext {
  /** The number the text's noun agrees with: `days` for `labels.days`, `nights` for `labels.nights`. */
  count: number;
}

/** Label context of `labels.selectionCount` — the input text in multiple mode. */
export interface SelectionCountContext extends PickerContext {
  /** Single dates picked. */
  dateCount: number;
  /** Ranges picked. */
  rangeCount: number;
  /** The number the text's noun agrees with: `dateCount + rangeCount`. */
  count: number;
}

/**
 * Data passed to the day-level callbacks: getDateMetadataCallback, renderDayCallback,
 * renderDayContentCallback, getBadgeTooltipCallback, getDayTooltipCallback.
 * Provides complete context about the day being rendered.
 *
 * Note: `cellElement` and the selection-state flags are optional because some callers
 * (metadata resolution, string-render tooltip paths) run before the day cell exists
 * or before selection state is resolved.
 */
export interface DayContext extends PickerRenderContext {
  // Date information
  date: Date;                  // JavaScript Date object for this day
  dateString: string;          // ISO format YYYY-MM-DD
  dayNumber: number;           // Day of month (1-31)

  // State flags
  isDayDisabled: boolean;      // THIS DAY is disabled (cannot be picked) — the date rules or the day's metadata `isDayDisabled`, same answer as the cell (getDateMetadataCallback's own ctx: the date rules only); the component's state is `isDisabled`
  isSelected?: boolean;        // Day is selected (single mode or start/end in range mode)
  isStartDate?: boolean;       // Day is the range start date
  isEndDate?: boolean;         // Day is the range end date
  isInRange?: boolean;         // Day is between start and end dates
  isToday: boolean;            // Day is today's date
  isWeekend: boolean;          // Day is Saturday or Sunday

  // Context
  monthIndex?: number;         // Which month column this day appears in (0-based); absent in the metadata path (no column)
  cellElement?: HTMLElement;   // Default rendered day cell (for augmentation pattern); absent in string-render/metadata paths
}

/**
 * Context passed to getMonthHeaderCallback — a single visible month header.
 */
export interface MonthHeaderContext extends PickerRenderContext {
  /** First day of the month being displayed */
  month: Date;
  /** Which visible month column this header belongs to (0-based) */
  monthIndex: number;
  /** Localized month name (e.g. "May") */
  monthName: string;
  /** Full year (e.g. 2025) */
  year: number;
}

/**
 * Context passed to getUnifiedHeaderCallback — the single header that spans a
 * unified-navigation grid/row.
 */
export interface UnifiedHeaderContext extends PickerRenderContext {
  /** First visible month in the grid */
  firstMonth: Date;
  /** Last visible month in the grid */
  lastMonth: Date;
  /** The anchor month that drives unified navigation */
  anchorMonth: Date;
  /** Localized month names (12 entries) */
  monthNames: string[];
}
