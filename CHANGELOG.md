# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0-rc07] - 2026-11-22

### Changed — example pages follow the devkit's building blocks (2026-12-07)
- Each demo is a `<kmwc-demo>` (its markup and script shown under it), what the reader presses sits above the
  picker and what to watch below it; buttons, switches, logs and read-outs are `data-kmwc-*` wiring instead of page
  scripts, `onclick` globals and `innerHTML` templates. Dates shared by the pages are `examples-data/dates.js`.
- Basic: BU02's toggles are `data-kmwc-call`; BU05–BU07 set their dates in their own scripts; BU08's value is a read-out.
- Logging is one live section (LG01): a control panel sets the type level and each `DRP:*` category's, instance
  buttons, a picker and the registry panel below; the page no longer turns debug on for every page on load
  (levels persist in localStorage). LG03–LG06 are demos.
- Time picker: each chapter's output box is a value read-out (the 23-listener page script is gone); TP09 / TP15 /
  TP21 are cards; TP07 says what happens — it falls back to `selection-mode="single"`, not to a date range.
- Responsive: each "Preview as full-screen" switch sets `presentation` as markup on its pickers; RS03's open buttons
  sit above the pickers; RS12's rule scripts are shown.
- Custom rendering: every callback is its demo's script (the snippets used other dates than the running code). CR01's
  slots were dated 2025 while the pickers were limited to the current month, so they never showed — the script moves
  them next to today; CR05's cloudy days are weekend days now; CR06's booking summary is a read-out.
- Localization: LO02–LO07 are demos, LO06 shows its running code, LO07's console text is the real warning.
- Events: every sub-demo of EV03–EV07 is a demo with its callback shown and a Clear log footer; EV01 logs through
  `data-kmwc-event-log`; the 650-line page script is gone.
- Badges & tooltips: every demo shows its script (the snippets used 2025 dates); BT07's tooltip-width selects are a
  control panel with Reset; the shared badge CSS is `examples-data/badge-styles.js`.
- Action buttons: each `actionButtons` setup is its demo's script; AB02's open buttons and AB06's presets sit above the
  picker (AB06's read-out never updated from the buttons — assigning `selectedRanges` fires no `change`); AB17 logs
  every `action` event.
- Theming: each themed demo attaches `examples-data/rich-demo.js` in its own script (a page script did it behind the
  markup and forced `commit-mode="apply"`, which the range pickers now state); TH14's typography and TH20's scale are
  control panels; TH25's swatches are `data-kmwc-call` above the picker.
- Data & API: DA02–DA08, DA21, DA22, DA27 run and show the code their snippets copied; DA09–DA12's script started with a
  stray `<script>` tag; DA14–DA20 drive the picker with `data-kmwc-call` buttons above it and value read-outs below
  (DA14's snippet claimed there was no `open` / `close` event); `alert()` and the four page scripts are gone.

### Internal — devkit `^1.0.0-rc23` and Vite 8 (2026-12-07)
- devkit `^1.0.0-rc23` (the example pages use its building blocks: demo wiring, control panels, call log, code tabs),
  `vite` `^8.4.1` (Rolldown + Lightning CSS); the library build keeps its exports, UMD wrapper and `dist/style.css`.
  `allowScripts` is gone: Vite 8 no longer installs esbuild. `kmwc sync` added `.github/workflows/release.yml` — pushing
  a version tag creates the GitHub Release from `release-notes/<version>.md`; `/publish` says so in its report.

### Changed — BREAKING: `showMessage()` is core `createMessage` — a string is text (2026-12-07)
- The message strip is core's `createMessage` (inline, SPEC §12.36), the same surface web-multiselect uses.
- **BREAKING — a string is plain TEXT** (it was `innerHTML`): markup in it shows literally. Rich content is an
  `HTMLElement` (`showMessage(el, opts)`); an element inside it with `data-action="custom" data-id="…"` still fires
  the `action` event with `source: 'message'` and its other `data-*` in `detail.dataset`.
- **BREAKING — no `--custom` message**: no `variant` now means `info` (was: an unstyled raw-HTML wrapper,
  `.drp__message--custom`, without the ✕). An element brings its own markup; pass `isDismissible: false` to drop the ✕.
- **BREAKING — markup from core**: the `.drp__message` element exists only while a message shows (inside
  `.drp__message-slot`, `display: contents`), `--visible` is set while shown and `--closing` while it animates out;
  the ✕ is `.drp__message-close` without `data-drp-action="hide-message"` (label `ariaLabels.close`, icon
  `closeMessage` as before). CSS that styled an always-present hidden `.drp__message` needs no `--visible` guard.
- **Added — `ShowMessageOptions.actions` / `isDismissible`**: `actions` are action items (like `action-buttons`;
  `text` / `tooltip` plain text) rendered as `.drp__message-action` buttons (`--danger` for `isDanger`); a click runs
  `beforeActionCallback` → the item's `onClick` → a built-in → the `action` event (`source: 'message'`, `item` = the
  entry), then the message hides (not while the `actions` lock is on). `isDismissible: false` = no ✕.
- `MessageVariant` is core's type (re-exported, same name and values). `danger` and `warning` are announced
  assertively (was: `danger` only).
- `showLoader('message')`: spins inside the shown message; with none shown it shows an empty, non-dismissible
  message of its own and `hideLoader('message')` takes it away again.

### Added — `labels` validated by core `isLabels` (2026-12-07)
- A `labels` object with a non-string value (`{"buttons.today": 5}`) is refused like any invalid input
  (`input-rejected`, a warning, the previous labels kept). Note: core 1.1.0 also refuses an `undefined` value
  (`{ 'buttons.clear': undefined }`, documented as "falls back to English") — fixed in core 1.1.1.

### Internal — core `^1.1.1` (2026-12-07)
- `@keenmate/web-components-core` → `^1.1.1` (`createMessage`, `isLabels`, the shared value lists).
- `open-trigger` / `presentation` / `value-format` / `calendar-placement` use core's value lists
  (`OPEN_TRIGGERS` / `PRESENTATIONS` / `VALUE_FORMATS`, `PLACEMENTS` from `/positioning`) instead of local
  copies — same values and defaults. Core `^1.1.1`: its CEM extractor resolves core's exported
  lists (the manifest / API.md keep the union types), and its `isLabels` accepts an `undefined` value (the
  English fallback above).

### Fixed — keyboard picks in apply mode keep the focus and the staged value (2026-12-03)
- `commit-mode="apply"` / `"manual"` (the default of the time / datetime pickers): a pick re-renders the calendar,
  and a re-render that replaced the FOCUSED control dropped the focus to the page — Enter / Space on the footer
  Now / Clear buttons (the phone sheet's initial focus is Now), Enter on a clock number. A keyboard user lost their
  place, and the "focus left the field" check discarded the staged value (a mouse / finger was saved by its press
  inside the field). The focus now moves to the replacement (the same control by its `data-*` attributes; a clock
  switching hours → minutes focuses the selected minute).
- `time-display="compact"`: Tab out of the last pill (its commit rebuilt the footer the Tab was moving to), and
  Enter / Escape in a pill or completing the last pill (all three blurred to the page) lost the staged time the same
  way. Enter / Escape / completion now end the edit with the focus kept on the pill; Enter / Space / a digit on it
  edits it again.
- Truly leaving (Tab out of the field, a press outside) still discards the staged change.

### Fixed — a tapped wheel row stays centred and commits (2026-12-03)
- `time-display="wheel"`: a commit in one column re-renders every column, and an uncommitted column is re-centred on
  its wall-clock default. When another column's settle commit (e.g. minutes right after opening) landed while a
  tapped row was still scrolling in / settling, the tapped column jumped back to its default before committing —
  tap hour 12 two rows away, the wheel ended on (and committed) 10. A column the user is moving (press / touch /
  wheel / row tap) is now left alone by re-render centring until its own settle commit has run.
- A tap no longer commits on a fixed 220 ms timer (which could fire mid smooth scroll and commit an in-between row):
  it commits through the column's settle debounce, once the scroll has actually stopped. The picker-wide
  `wheelScrollLock` is gone; only the picker's own instant centring event is skipped, per column.

### Internal — core `^1.0.0` (npm) and devkit `^1.0.0-rc21` (2026-12-03)
- `@keenmate/web-components-core` → `^1.0.0`, the first stable core, tested through a local link during the final audit.
  devkit `^1.0.0-rc21` (with vitest 5, vite `^7.3.8`, `@playwright/test` `^1.65.0`, `engines.node`): e2e tests that provoke an error now name it (`expectConsoleErrors` / `expectPageErrors`)
  instead of tolerating it; `kmwc sync` refreshed the generated Makefile and the CLAUDE.md devkit block.

### Fixed — no phantom `'select'` scroll from a closed time picker (2026-12-03)
- A render while the picker was closed (an option change, e.g. assigning `beforeScrollCallback`) still centred the
  hidden wheel columns / time rolls and ran `beforeScrollCallback` with `source: 'select'` although nothing was
  selected and nothing could scroll (`display: none`). The centring now runs only while the picker is shown; opening
  centres every column as before and reports it as `source: 'open'`.

### Changed — BREAKING: `configureBreakpoints` is no longer re-exported (2026-12-01)

- Core 1.0.0 replaced `configureBreakpoints(map)` with the page setting `window.components.breakpoints = map`
  (`null` = back to the `--base-breakpoint-*` tokens), next to `window.components.motion` / `locale`. The re-export
  is gone with it, no alias. Upgrade: `configureBreakpoints({ mobile: 640, desktop: Infinity })` →
  `window.components.breakpoints = { mobile: 640, desktop: Infinity }` (may be set before the component loads).
  New in the same core: `window.components.os = 'windows' | 'macos' | … | 'auto'` sets the OS that shortcut labels
  and `Mod` follow.

### Changed — the input's calendar icon follows `open-trigger` (2026-12-01)
- Like web-multiselect's chevron: `focus` — unchanged (decorative, a press opens); `typing` — a click on the icon
  opens the calendar (an explicit gesture; a press on the input still doesn't), class `drp__input-calendar--opens`;
  `manual` — the icon is hidden (nothing on the control opens there). The icon never becomes a tab stop (↓ / Alt+↓ is
  the keyboard path). Was: the icon showed in every mode and opened only with `focus`.

### Internal — core `^1.0.0-rc29` (2026-12-01)
- `@keenmate/web-components-core` → `^1.0.0-rc29`, the release with the label support used by the "labels" fix below. No other change.

### Added — ↓ / Alt+↓ opens the calendar (2026-12-01)
- ArrowDown / Alt+ArrowDown in the input opens a closed calendar (WAI-ARIA combobox; like web-multiselect) with
  every `open-trigger` — `manual` too: there only deliberate acts open it (`open()` / `toggle()` and ↓ / Alt+↓; click,
  focus and typing don't), so a keyboard user is never locked out.
  It highlights the selected day (range: the end, or the start while the end is open; multiple: the last pick), else
  today, else the first enabled day; focus stays in the input, the next arrow moves the highlight, Enter picks.
  `readonly` / `disabled` / an `open` lock / an inline calendar: no change (open()'s gates). IME-safe.
  Was: ↓ moved the caret only, a closed calendar stayed closed.

### Changed — BREAKING: `calendar-open-trigger` is `open-trigger` (2026-12-01)
- `calendarOpenTrigger` / `calendar-open-trigger` → `openTrigger` / `open-trigger` (values `focus` | `typing` | `manual`,
  default `focus`, behaviour unchanged except ↓ / Alt+↓ now opens in `manual` too — see Added). One name for "what opens the popup" across the Keenmate components
  (web-multiselect gets the same input; rulebook D-NC-27). No alias (v2 major).
- With `focus` a `<label>` click opens the calendar like Tab does (core rc29 focuses the input); `typing` / `manual`
  opt out — the label click then only focuses the input.

### Fixed — a `<label>` reaches the input (core 1.0.0-rc29) (2026-11-30)
- A `<label for>` / wrapping `<label>` click focuses the picker's input (with the default `open-trigger="focus"`
  it also opens the calendar, like tabbing in), and the input is named by the label / the host's `aria-label` /
  `aria-labelledby` (screen readers read "Check-in date", was the placeholder "YYYY-MM-DD"). A disabled picker ignores
  the label click. Done by core (SPEC §6.6 "Labels") over the validity anchor; e2e `form-label.spec.ts`.

### Changed — focus marks readable with any primary (base-css-variables 2.3.0) (2026-11-29)
- New `--drp-focus-color`: the contract's `--base-focused-outline-color`, else the same formula on `--drp-accent-color`
  (the accent moved just far enough for 3:1 on every default surface). A navy primary's rings went from ~1.4:1 to ~5.8:1
  in dark mode. The default blue in light mode is unchanged.
- The day cell outline (`--drp-day-focused-outline`), the compact time pill ring (`--drp-compact-pill-focus-ring`) and
  the field's focus border (`--drp-input-border-focus` fallback) default to it. The knobs still override.
- New `--drp-focus-outline` (the buttons' outline: `--base-focused-outline`, else
  `--drp-focus-outline-width` solid `--drp-focus-color`) and `--drp-focus-outline-width` (`--base-outline-width`, 2px)
  — the `--base-*` focus tokens are read once in `variables.css` (rulebook C-BV-6 / C-BV-9).
- The field's 5% halo is now a solid ring of the focus color outside the focus border, so border + ring make one
  `--base-outline-width` (2px) line. `--drp-input-focus-shadow-color` defaults to `--base-input-shadow-color-focus` /
  `--drp-focus-color`, and `--drp-input-focus-shadow-size` to `--base-outline-width` minus the border (was 3px).
- Focus widths read `--base-outline-width` (2px): the day outline (`--drp-day-focused-outline-width`), the pill.
- A day cell with real keyboard focus but without `.drp__day--focused` now shows the ring (it had `outline: none`).
- The nav ‹ ›, action buttons, message ✕, clock digits / numbers / AM-PM and compact AM-PM buttons get a
  `:focus-visible` ring (`--base-focused-outline`, else `--drp-focus-color`) instead of the browser default.
- The phone sheet's ✕ ring: `--drp-sheet-close-focus-color`, else the page-wide `--km-sheet-close-focus-color`, else
  `--drp-focus-color` (so a `--drp-accent-color` override recolours it) — the chain web-multiselect / grid / dropzone /
  commandpalette use.
- devDependency `@keenmate/base-css-variables` → `^2.3.0`.

### Added — a value too long for the field ends in an ellipsis + a full-value tooltip (2026-11-28)
- `.drp__input` has `text-overflow: ellipsis` (unfocused; focused = the normal scrolling text) instead of
  clipping mid-character. Hovering a field whose text is clipped shows the whole value in the drp tooltip
  (`.drp__tooltip` + `.drp__value-tooltip`, core `createTooltip`, the day / action-button tooltip look and
  `--drp-tooltip-*` tokens). None while the text fits, while the input has focus, while the calendar is open,
  or on a device without hover (phone sheet: ellipsis only); disabled / readonly fields keep it. Clipping is
  measured at every show, so value changes and resizes need no observer.

### Removed — BREAKING: `input-size`; the picker sizes only through `--drp-rem` (web-multiselect's model) (2026-11-28)
- **BREAKING:** the `input-size` attribute / `inputSize` property and the `.drp__input--<size>` /
  `.drp__input-wrapper--<size>` classes are removed. Like web-multiselect, the field, the calendar popup and the
  icons all scale off one unit, `--drp-rem`; the presets are just `--drp-rem` values:

  | Was | Now |
  |---|---|
  | `input-size="xs"` | `style="--drp-rem: 8px"` |
  | `input-size="sm"` | `style="--drp-rem: 9px"` |
  | `input-size="md"` (default) | nothing (`--drp-rem: 10px`) |
  | `input-size="lg"` | `style="--drp-rem: 12px"` |
  | `input-size="xl"` | `style="--drp-rem: 14px"` |

  An `input-size` attribute left in markup is simply unknown (ignored).
- **BREAKING (CSS):** the 25 `--drp-input-size-<size>-{font,padding-v,padding-h,height,icon-size}` variables are
  removed; the field has one set of metrics (the former md tier), all off `--drp-rem`, named like web-multiselect's
  `--ms-input-*`: `--drp-input-size-md-font` → `--drp-input-font-size`, `--drp-input-size-md-height` →
  `--drp-input-height`, `--drp-input-size-md-padding-v` → `--drp-input-padding-v`, `--drp-input-size-md-padding-h`
  → `--drp-input-padding-h` (the old, unused `--drp-input-padding-h` now drives the field), `--drp-input-size-md-icon-size`
  → `--drp-input-icon-size`. The ✕ glyph = `--drp-input-icon-size`, its button = that + `0.4em`;
  `--drp-input-clear-size` / `--drp-input-clear-icon-size` / `--drp-input-gap` / `--drp-input-icon-opacity` unchanged.
- `--drp-month-min-width` (280px) / `--drp-month-min-width-inline` (250px) are now `28` / `25 × --drp-rem` (same at
  10px), so a smaller or larger `--drp-rem` scales the calendar popup's width too.

### Changed — the input's ✕ matches the calendar icon (2026-11-28)
- The ✕ glyph defaults to the field's icon size (`--drp-input-icon-size`, same as the calendar) and its button to
  that + `0.4em` (a hover rim), instead of a fixed 14px glyph in a 24px box, so it scales with `--drp-rem`.
  `--drp-input-clear-icon-size` / `--drp-input-clear-size` are now unset knobs: set either to override.

### Changed — the field is a flex row (web-multiselect's layout) (2026-11-28)
- **BREAKING (CSS):** the field box moved from `.drp__input` to `.drp__input-wrapper`. The wrapper now draws the
  border, background, radius, height, inline padding, hover border, the `:focus-within` focus ring and the disabled
  look; it is a flex row (`input`, ✕, calendar icon) with `--drp-input-gap` between them. `.drp__input` is
  borderless and transparent (`flex: 1 1 auto; min-width: 0`), so long text scrolls inside it and never runs under
  the icons; the ✕ and the calendar icon are plain flex items (no absolute positioning). Custom CSS targeting
  `.drp__input`'s border / background / focus / height must target `.drp__input-wrapper`. The `--drp-input-*`
  tokens apply to the wrapper.
- **BREAKING (CSS):** `--drp-input-clear-inset` is removed → `--drp-input-gap` (default 0.6rem, ms's
  `--ms-input-gap`) spaces the input, the ✕ and the calendar icon.
- The floating calendar anchors to the field box (the wrapper), not the inner `<input>`; a press on the field
  outside the text (its padding, the gap, the calendar icon) focuses the input and opens the calendar.

### Fixed — the input's calendar icon shows (named icon `calendar`) (2026-11-28)
- The calendar icon in the input never showed: since 1.14.0-rc01 it was a `.drp__input::after`, which an `<input>`
  doesn't render. It is now a real element after the ✕ (`.drp__input-wrapper > .drp__input-calendar`), the named
  icon `calendar` (`icons` / `window.components.icons` / `renderIconCallback` replace it; repainted in place). Same
  tokens: `--drp-icon-calendar`, `--drp-input-icon-size`, `--drp-input-icon-opacity`; decorative
  (`pointer-events: none`, a click opens the calendar via the input), dimmed with a disabled input, RTL-mirrored.
- The ✕ now sits before the calendar icon (both flex items of the field, see the next section).

### Changed — clicks inside the calendar reach page listeners (2026-11-28)
- The calendar no longer calls `stopPropagation()` on its clicks (a leftover of the pre-core outside-click
  manager): core's overlay tree decides the outside click, so a click inside still keeps the calendar open,
  and page-level `click` listeners now see calendar clicks.
- `beforeScrollCallback` also covers the wheel display: opening centres each wheel column (`source: 'open'`,
  `instant`), a row click centres it (`'select'`, `--drp-scroll-behavior`), both through core
  `scrollIntoContainer` like the rolls. `BeforeScrollContext.timeField` adds `'ampm'` (the wheel's AM/PM
  column, `timeValue: null`).

### Changed — the `--drp-*` tokens are declared on `:host` only (2026-11-28)
- `variables.css` declared the tokens on `:host, :root`; the `:root` half (for the removed standalone engine)
  is gone, like every other Keenmate component. A page that loads `dist/style.css` and reads a `--drp-*`
  value from `<html>` (`getComputedStyle(document.documentElement)`) now gets nothing — read it from the
  element. Overrides still go on `web-daterangepicker` (a `--drp-*` on `:root` never reached the shadow tree).
- The sheet's touch rescale (`data-drp-fullscreen`) is set on the host only (no `<html>` fallback).

### Internal — own copies replaced with core (2026-11-28)
- The own `prefers-reduced-motion` block in `variables.css` is gone: core `MOTION_CSS` zeroes `--base-duration-*`
  (and sets `--base-scroll-behavior: auto`), which `--drp-transition-*` / `--drp-scroll-behavior` already follow.
- The day reveal reads `--drp-scroll-behavior` with core `readScrollBehavior` (the CSS default `smooth` is unchanged).
- The wheel's 120 ms scroll-settle wait is core `createDebounce`.
- Dead standalone engine code removed: `injectGlobalStyles()` / `areStylesLoaded()` (no caller; the engine is
  internal), the computed-`direction` `isRtl` fallback and the `document.body` mount default (the element always
  passes both).

### Added — named icons + the `icons` input (rulebook C-CA-42) (2026-11-28)
- The picker's own icons have names — `prevMonth` / `nextMonth` (the month arrows, per-month and unified header),
  `clearSelection` (the input ✕), `closeMessage` (the message ×) — and render through core `renderIcon` with
  `defaults` (`src/icons.ts` `DRP_ICONS`; look unchanged). New `icons` input (`toObject({ validate: isIconMap })`,
  property or JSON attribute, `on: 'update'`) and the page-wide `window.components.icons`
  (`'web-daterangepicker.<name>'` first) replace one by name; the maps also apply to action-button `icon` strings.
  The element's / page `renderIconCallback` sees the names. New types `DateRangePickerIconName` / `DateRangePickerIcons`.
- `iconsChanged()` repaints every icon in place (`data-drp-icon` slots + the action bar) — selection, shown months
  and an open calendar kept; an own `renderIconCallback` change does the same.
- **BREAKING (CSS):** the arrows / input ✕ are child elements (`.drp__glyph--prevMonth` …), no longer the button's
  `::before`; custom CSS on `.drp__nav--prev::before` & co. must target the child.
- A click inside an internal control (`data-drp-action`: nav arrows, month header, message ×) acts on the control,
  not only a click on its own box.

### Added — render callbacks get `labels` / `isReadonly` / `isDisabled` and re-run in place when they change (2026-11-28)
- Every render / display callback's ctx (`PickerRenderContext`: `DayContext`, `MonthHeaderContext`, `UnifiedHeaderContext`,
  `SummaryContext`) carries `labels` (core `createLabelsView`), `isReadonly` and `isDisabled` (the component's effective
  state, a disabled `<fieldset>` included). A `readonly` or effective-disabled flip re-runs them in place (calendar +
  summary; selection and visible months kept), like a `labels` / locale change already did.
- **BREAKING:** a day's disabled flag is `isDayDisabled` everywhere — `DayContext.isDisabled` → `isDayDisabled`,
  `DayMetadata.isDisabled` (returned by `getDateMetadataCallback` / `getMonthDataCallback`) → `isDayDisabled`,
  `is-disabled-member` / `isDisabledMember` → `is-day-disabled-member` / `isDayDisabledMember` (default field
  `isDayDisabled`). No aliases. `ctx.isDisabled` is the component's state (web-multiselect `isOptionDisabled` shape).

### Added — the sheet close button follows `icons` (core 1.0.0-rc28 `createSheetHeader({ host })`) (2026-11-28)
- The phone sheet's ✕ is the icon `close` (core `renderIcon`): `el.icons` / `window.components.icons` / the icon hooks replace it;
  unset → the same built-in ✕ as before (the `--*-sheet-close-icon` variable still applies).

### Added — `renderLoadingCallback` ctx gets `labels` / `isReadonly` / `isDisabled` (core 1.0.0-rc28) (2026-11-28)
- The loader hook (instance and page-wide `window.components.renderLoadingCallback`) now receives the same render state as
  every other render callback: `ctx.labels.text(key)` / `.html(key)`, `ctx.isReadonly`, `ctx.isDisabled` (the effective
  state). Core `renderLoader()` requires them (core decision 7 of the final audit).

### Internal — core 1.0.0-rc28 option renames (rulebook D-NC-26 revised) (2026-11-28)
- Core option fields renamed in core rc28 (`on*` = an event, `*Callback` = the component relies on it): `createPointerDrag` `onDragMove` / `onDrop` / `onDragCancel`, `createPopover` `onClose` / `onPositionDrift`, `createRovingFocus` `onFocusItem`. No behaviour change.

### Fixed — a metadata-disabled day is disabled on every path (2026-11-28)
- **A day disabled only by its metadata** (`specialDates` / `getDateMetadataCallback` / `getMonthDataCallback`
  `isDayDisabled`) rendered disabled, but arrow keys focused it, drag-to-adjust dropped a range endpoint on it, and the
  range-gap handling (`disabled-dates-handling` `prevent` / `block` / `split` / `individual`, `change.detail.dates`)
  and month / year navigability ignored it — they read the date rules only. Every path now asks
  `DateRangePicker.isDayDisabled(date)`. A rendered day answers from the render (cached per day, no second
  `getDateMetadataCallback` call); a day not rendered uses the loaded `getMonthDataCallback` data / `specialDates`,
  else the date rules (`getDateMetadataCallback` is never asked for it). e2e: `metadata-disabled.spec.ts`.

### Fixed — a metadata-disabled day's render ctx (2026-11-28)
- **`renderDayCallback` / `renderDayContentCallback` ctx `isDayDisabled` agrees with the cell**: it was computed from
  the date rules only (`min-date`, `disabled-dates`, …), so a day disabled by its metadata (`specialDates` /
  `getDateMetadataCallback` / `getMonthDataCallback` `isDayDisabled`) rendered disabled but reported `false`. The cell,
  the render ctxs and the badge-tooltip ctx now read one answer (`DateRangePicker.isDayDisabled(date)`: metadata
  override, else the date rules). e2e: `callbacks-extra.spec.ts`.

### Fixed — escaping, keyboard month change (2026-11-27)
- **`month-names` / `weekday-names` are plain text**: the rolling month list and the weekday column headers put the
  names into `innerHTML` unescaped (markup in a name was parsed); they are escaped now (core `escapeHtml`), like the
  month header, which already set them as text. e2e: `locale.spec.ts` (`<img onerror>` name).
- **A keyboard month change focuses the day of the NEW month** (BG7): PageUp / PageDown, Ctrl+Left / Right, Home /
  End cycling and an arrow across the month edge refocused on a `setTimeout(0)`, which fired before the new month
  rendered when a `beforeMonthChangeCallback` / `getMonthDataCallback` was async — the real focus was lost and the
  Up / Down weekday came from the old month. The new position is now set on the month change's promise, after the
  render (one shared `focusDayInColumn()`). e2e: `callbacks.spec.ts`.

### Changed — a keyboard-shown tooltip takes the first Escape (core 1.0.0-rc27) (2026-11-27)
- A tooltip shown by keyboard focus (a focused day's day / badge tooltip, a focused action button's tooltip) now
  takes the first Escape; the calendar closes on the next one. A hover-shown tooltip doesn't take Escape.

### Docs (2026-11-27)
- README XSS notice: `getMonthHeaderCallback` / `getUnifiedHeaderCallback` (and `getMonthDataCallback`'s
  `monthHeaders`) set plain text — moved to the safe list, with `month-names` / `weekday-names`.
- `docs/accessibility.md`: messages are announced (core `announce()`), the modal / sheet are `role="dialog"`, the
  2.x line, and no "high-contrast" claim for the day focus outline (it is the theme accent).
- README browser floor: Chrome / Edge 123+, Firefox 128+, Safari 18+ (was 111+ / 113+ / 16.2+; the `oklch(from …)` /
  `light-dark()` colour fallbacks need the newer versions).

### Internal (2026-11-27)
- `registerComponent()` takes the element class without the `as unknown as CustomElementConstructor` cast.

### Changed — base-css-variables 2.2.0 (2026-11-27)
- `@keenmate/base-css-variables` → `^2.2.0`: without pure-admin the picker now renders at its intended size (the
  contract's `--base-rem` is 10px, was 1rem); the `--base-rem` contract allowance is removed from `contract-check.json`.

### Changed — core 1.0.0-rc27 (2026-11-27)
- `@keenmate/web-components-core` → `^1.0.0-rc27`: its internal verbs are renamed (`dispatch*` / `reconcile*`;
  drp passes `runAction(…, { dispatchAction })`), and built-in action-button icon names (`check`, `close`, …) now
  draw core's own glyph on a page without `base-css-variables` (a page `--base-icon-<name>` still wins). No
  consumer-facing change.

### Changed — the phone full-screen sheet is modal on core's `.km-sheet` frame (2026-11-23)
- **The full-screen sheet is a core modal session** (`startModalSession`, rulebook C-CA-19): the page behind is
  inert, Tab stays in the sheet, Escape / the phone Back gesture / the ✕ close it, the page scroll is locked, the
  sheet fits above the soft keyboard, and a tap-open's ghost click is swallowed — one core call instead of drp's own
  scroll lock / Back entry / keyboard inset / ghost-click guard. Opening it closes the page's open dropdowns and
  popovers (core). A keyboard open hands focus back to the input on close; a tap open doesn't (no soft keyboard).
- **The sheet frame is core's `.km-sheet`** (`SHEET_CHROME_CSS`): drp's own fixed / 100dvw x 100dvh / safe-area
  frame CSS is gone. The documented `--drp-fullscreen-bg`, `--drp-fullscreen-text-color` and
  `--drp-z-index-fullscreen` still drive it (mapped onto core's `--_km-sheet-*`). drp keeps its floating ✕ (merged
  header), the relocated input and the touch-scale `--drp-fullscreen-rem`. New: the sheet fades / slides in on open
  (core motion tokens; `motion="none"` / reduced motion = instant).
- **`fullscreen-autofocus` moves the input into the sheet header** (as `show-fullscreen-input` does): the page
  behind the modal sheet is inert, so the focused field has to be in the sheet, visible above the keyboard.
- **The modal and the sheet are no longer also a floating popover** (W11): one overlay entry each — the core modal
  session (Escape keeps the "a compact time field's Escape reverts its edit first" rule). Fixes BG6: a page overlay
  opening in code (another picker's floating calendar) no longer dismisses an open modal.
- **The modal backdrop click is core's** (session `dismissCallback('backdrop')`, ignored when
  `close-on-outside-click` is off) — drp's own pointerdown / click gate is gone; core's ghost-click guard covers the
  opening tap. The backdrop keeps its `.drp__backdrop` element and `--drp-modal-backdrop-bg` /
  `--drp-z-index-modal-backdrop` / `--drp-modal-transition`.

### Changed — core 1.0.0-rc26 (the naming release) (2026-11-23)
- `@keenmate/web-components-core` → `^1.0.0-rc26`; adopted its renames: `observeTextInput`, `fitToVisibleViewport`,
  `resolveLocaleSettings`, `getEngineConfig()`, option fields `closeCallback` / `driftCallback` (popover),
  `dismissCallback` (modal session), `closeCallback` (sheet header), `focusItemCallback` (roving focus),
  `appliedCallback` (custom styles). No behaviour change.
- **BREAKING (forced by core):** the re-exported type `RenderLoaderCallback` → `RenderLoadingCallback`; the core
  element method `setAttributes()` → `setProperties()` (API.md regenerated; it also now lists core's `on()`,
  `isLoggingEnabled`, `controller`).

### Fixed — day-grid arrows at the month edge (2026-11-23)
- **An arrow at a `min-date` / `max-date` (or navigation-locked) month edge keeps the focused day**: it used to jump
  to the first / last day of the same month because the refused month change still moved the focus.
- **Arrows from a focused neighbour-month cell** step to the nearest day of the shown month (core's grid step);
  they used to move from the previous keyboard position instead.

### Internal — day-grid month edge on core `createRovingFocus({ boundaryCallback })` (G11) (2026-11-23)
- Plain arrows are core's alone; at the month edge core calls `boundaryCallback` and drp's `moveFocus` crosses into
  the neighbour month. Deleted the pre-listener's arrow routing and `canGridMoveWithinMonth` (a private copy of
  core's grid step rule). e2e: RTL month edge, min / max edge, neighbour-month cell (`day-grid.spec.ts`).

### Changed — range drag on core `createPointerDrag` (G10b) (2026-11-23)
- The day-cell drag (draw a range / drag an endpoint) runs on core `createPointerDrag` on the calendar instead of
  drp's own per-cell `pointerdown` + document `pointermove` / `pointerup` listeners and pointer capture. Same rules:
  mouse / pen drag from any enabled day past 5 px; touch drags only an endpoint of a complete range (no long press),
  a swipe elsewhere still scrolls; the drp hit test (`elementsFromPoint` stack scan, nav-button month repeat) runs in
  `moveCallback`; a `pointercancel` still finalizes like a release.
- New: **Escape during a drag aborts it** — the preview goes, the range goes back to what it was and the calendar
  stays open (before, Escape went on to the picker). The click that ends a drag is swallowed by core. A secondary
  mouse button no longer starts a drag.

### Internal — hover-preview e2e no longer depends on the viewport height (2026-11-23)
- `hover-preview.spec.ts` "moving the mouse away … clears the hover preview" moved the mouse onto the page `<h1>`. On
  a short viewport (Playwright's default 1280x720) the bottom-most picker's floating calendar flips above its input
  and covers the heading, so the hover hit the calendar (correct flip behaviour, not a regression). The test now moves
  to a free spot beside the calendar's own box.

### Internal — core `deepActiveElement` instead of a private copy (Q14) (2026-11-23)
- The staged-selection leave check ("is the focus still in the field?") reads core `deepActiveElement()` (the focused
  element through open shadow roots) instead of its own per-root `shadowRoot.activeElement` walk. No other private
  copies of the now-exported core helpers (`deepClosest`, `isDeepInside`, `runSafely`, `notifyListeners`) in drp.

### Internal — custom-CSS variable lint from core (G26) (2026-11-23)
- The dev-only "custom CSS sets a `--drp-*` variable nothing reads" warning is core's
  `createCustomStyles({ lintCssVars: { prefix: '--drp-', componentCss } })` (passed only under
  `import.meta.env.DEV`, so production builds skip it). drp's own consumed-var cache, warned set and check method are
  gone. Same behaviour (one warning per name per element, "Did you mean …" hints); the text is now core's
  (`custom CSS (<layer>) sets "--x", which no web-daterangepicker style reads — it has no effect. …`).

### Fixed — range day / night counts across a DST change (2026-11-23)
- The summary's days / nights (`allow` / `block` handling, also the drag preview) and the `change` event's
  `getTotalDays()` divided the millisecond difference by 24h and floored it — a range over the spring-forward day
  (a 23h day) counted one day short (28–30 Mar 2026 in Europe/Prague: 2 days instead of 3). They now count calendar
  days (`countDaysInclusive`).

### Internal — month navigation on core's exclusive async runner (2026-11-23)
- One month change at a time (`beforeMonthChangeCallback` + `getMonthDataCallback`) now runs on core
  `createAsyncRunner({ concurrency: 'exclusive' })` instead of drp's own `isMonthChanging` flag (decision Q9).
  Behaviour unchanged: clicks / keys during a slow async callback are ignored (not stacked), a refusing callback
  keeps the month. New e2e for rapid navigation during a slow async callback (`callbacks.spec.ts`).
- `VALIDATION-NOTES.md`: the C-RO-9 entry is gone — the rulebook check now accepts core's `.km-sheet` frame.

### Internal — unit test suite (2026-11-23)
- **vitest unit suite** for the pure date logic in `test/unit/` (`npm test` / `npm run test:unit`; vitest 3 dev
  dependency, node environment, `TZ` pinned to a DST zone in `vitest.config.ts`): date-mask parsing, typed / range
  text parsing, the progressive input mask, rolling year / month ranges, the min / max / weekday / disabled-date
  rules, ranges over disabled days (`block` / `split`), the form-value serializer and its round trip, the attribute
  converters, the English labels. Rendering stays in the Playwright e2e specs. `test/COVERAGE.md` lists it.
- The date-mask parsing moved out of the engine class into the pure `src/date-format.ts` (`parseDateFormat`,
  `parseDateText`, `findDatePair`); the engine methods delegate — no behaviour change.

### Changed — BREAKING: label templates read the text's context (`{ctx.*}`, `ctx.count`) (2026-11-22)
- **BREAKING: every count label passes its text spot's context as `{ ctx }`** (core rc25 dotted-path labels,
  rulebook D-NC-24) — templates read `{ctx.<path>}`, numbers locale-formatted, values escaped in HTML labels; a
  `translateCallback` gets the context raw as `params.ctx`. `labels.days` / `labels.nights` → new
  `SummaryLabelContext` (the `SummaryContext` of `renderSummaryCallback` + `count` = `days` / `nights`; built for the
  default summary too, not only when the callback is set); `labels.selectionCount` → new `SelectionCountContext`
  (`dateCount`, `rangeCount`, `count`). Both types exported. No aliases for `{count}`.
- **`ctx.count` = the number the text's noun agrees with** (for an i18n library's plurals:
  `i18next.t(key, { ...params, count: params.ctx?.count })`).
- **English defaults put no plural noun after a number:** `labels.days` `{count} days` → `Days: {ctx.count}`,
  `labels.nights` `{count} nights` → `Nights: {ctx.count}`, `labels.selectionCount` `{count} selection(s)` →
  `{ctx.count} selected`. **BREAKING:** `labels.day` / `labels.night` are removed — `labels.days` / `labels.nights`
  cover every count (plurals via `translateCallback`).
- Docs: usage guide "Labels (i18n)" (the `{ctx.*}` rule, per-key contexts, the i18next bridge), README What's New,
  release notes, API.md, `ai/basic-usage.txt`, `examples-localization.html` / `examples-data-api.html` snippets; e2e
  label / locale specs.

### Added — `required` through core validity (rulebook C-CA-41) (2026-11-22)
- **`required` attribute / `isRequired` property** (`toBool('presence')`, reflects, element-only): while the picker
  has no complete value the host has `validity.valueMissing` and a form refuses to submit (core `refreshRequired()`,
  SPEC §6.6; the browser bubble anchors on the visible input, the host for `inline`). "No complete value" = nothing
  the form would submit: no date (single), no complete range (a half-picked range is empty), no date / range
  (multiple), no time; typed text counts once committed. Read-only / disabled (incl. a disabled `<fieldset>`) are
  never missing. Core sets `aria-required` on the internals and `:state(required)`. Re-evaluated on every form-value
  write (pick, ✕ / Clear, `el.value`, the selection setters, `clearSelection()`, `form.reset()`, rebuilds).
  Independent of the `getValueFormatCallback` `customError`.
- New label **`errors.required`** (default "Select a date.") — the `valueMissing` message; one key for every mode.
- `examples-data-api.html` **DA27 · Required + validation** (a form with a required range + single picker, the native
  bubble on Submit, a live `validity` / `validationMessage` line); DA25 lists `isRequired`; the DA23 form snippet
  drops its manual empty check. e2e `required-validity.spec.ts` (fixture `test/required-validity.html`).

### Fixed — clearing a range from code (2026-11-22)
- `el.selectedRanges = []` in `range` mode now clears the selection (the start / end envelope stayed, so the range
  read back and was still submitted).
- `el.controller.clearSelection()` now also clears the submitted form value (it cleared only the engine; the hidden
  input kept the old value) — it goes through the element's `clearSelection()`.

### Internal — base-variables sweep (C-BV-3 / C-BV-6 / C-BV-9) (2026-11-22)
- The manifest marks the 19 `--drp-sheet-*` knobs and `--drp-fullscreen-input-font-size` `"input": true` (unset by
  design: pass-throughs to core's `--_km-sheet-*` / a fallback-read knob — a `:host` value would cut the page-wide
  `--km-sheet-*` chain). The obsolete VALIDATION-NOTES "C-BV-6 input variable" entry is gone.
- The sheet-chrome mapping and the effective sheet geometry fullscreen.css lays out around (`--_drp-sheet-close-size`
  / `-header-gap` / `-title-font-size`, the only `--base-*` reads outside variables.css) moved to a `.drp__picker`
  block in variables.css.
- The `grid-rows` / `grid-columns` inputs now reach CSS through the private `--_drp-grid-rows` / `--_drp-grid-columns`
  (runtime state, not in the manifest) instead of overwriting the public `--drp-grid-*` knobs; the CSS reads the
  private value first, then the knob — same precedence as before. No visual change (screenshots byte-identical).

### Docs — example-page snippets: one live demo, the rest reference snippets (2026-11-22)
- `examples-custom-rendering.html` CR01 (named day slots) is a `<kmwc-demo>`: the shown code IS the live markup, so
  it can't drift. The other code blocks on the action-buttons, badges-tooltips, custom-rendering, data-api,
  events-callbacks, localization, logging, responsive and theming pages are simplified excerpts of toggle-driven page
  scripts / API listings, so they carry `data-kmwc-snippet` (devkit: a reference snippet on purpose). Clears doctor's
  `[pages]` hand-copied-snippet warnings.

### Internal — phone / tablet e2e specs follow the project's browser (2026-11-22)
- `e2e/presentation-phone.spec.ts`, `e2e/mobile-time.spec.ts` and `e2e/presentation-tablet.spec.ts` spread the
  `iPhone 13` / `iPad (gen 7)` presets WITHOUT their `defaultBrowserType: 'webkit'`, so `--project=chromium` no
  longer launches WebKit (whose process hung on shutdown → "worker did not exit", exit 1). They run in Chromium +
  WebKit and skip in Firefox (no `isMobile` emulation). Tests only.

### Changed — BREAKING (types only): `DatePickerOptions` is no longer exported (2026-11-22)
- **The `DatePickerOptions` type is gone from the package exports** — it named the internal engine (internal since
  38d76b4). `DateRangePickerConfig` is now self-contained (every input as a typed key, no engine-named base type);
  use it instead (`Partial<DateRangePickerConfig>` for a subset). Runtime behaviour is unchanged.

### Changed — tooltips fade out through core (2026-11-22)
- The local tooltip fade rules (`opacity` / `transition` on `.drp__tooltip`, the `--visible` and `@starting-style`
  rules) are gone: core `createTooltip` now fades the tooltip in AND out (`km-tooltip--hiding`, `--base-duration-fast`,
  follows `motion`) and sets `data-placement` on it.

### Added — the page-wide icon hook repaints live pickers (2026-11-22)
- **Assigning `window.components.renderIconCallback` after a picker rendered repaints its action-button icons**
  (core `iconsChanged()` hook, rulebook C-CA-40) — in place: the selection, the shown months and an open calendar
  stay. Load order between the page's icon setup and the component no longer matters.

### Changed — `locale` is unset by default (2026-11-21)
- **The `locale` input defaults to unset (`el.locale` reads `null`) instead of `'auto'`** (rulebook C-CA-38, the
  shape every Keenmate component shares). Unset = the page-wide `window.components.locale.locale`, else the browser
  language — the same behaviour as before; `locale="auto"` / `el.locale = 'auto'` keep working (core `resolveLocale`
  treats them as unset). The internal engine no longer carries its own `'auto'` default (one source). It drives the
  shown date format (unset `date-format-mask`), the `Intl` month / weekday names, the `auto` week start and the
  `{ctx.count}` numbers in labels. Typed `locale?: string | null`.
- `examples-localization.html` LO11 gets an element `locale` toggle (`fr` / `de` / `cs` / unset); LO05 uses
  `locale="cs"` instead of `locale="auto"`.

### Changed — BREAKING: `renderSummaryCallback`'s `ctx.labels` is `{ text, html }` (2026-11-21)
- **`ctx.labels` in a callback context (`renderSummaryCallback`'s `SummaryContext`) is now core
  `createLabelsView(labels)`: a frozen `{ text(key, params), html(key, params) }`** over the full chain — instance
  `labels`, the element's and the page-wide `translateCallback`, page-wide labels, English — with numbers
  locale-formatted (rulebook core-adoption.md). Before, it was the plain resolved-template object, so a callback
  skipped both `translateCallback`s and had to fill `{count}` itself. Type: `DateRangePickerLabels` →
  `LabelsView<DateRangePickerLabels>`.
  ```js
  // before
  ctx.labels['labels.days'].replace('{count}', ctx.days)
  // after
  ctx.labels.html('labels.days', { count: ctx.days })   // innerHTML (params escaped); .text() for plain text
  ```
- Fixed: the custom-summary demos on the Data & API page and in API.md read the long-gone `ctx.localeStrings.*`
  (threw / rendered `undefined`); they now use `ctx.labels.html('labels.days', { count })` etc.

### Docs — the shared localization page (2026-11-21)
- **`examples-localization.html` — the shared localization page**: the six shared sections first (LO01 instance
  `labels`, LO08 page-wide dictionary, LO09 `translateCallback`, LO10 screen-reader name follow, LO11 `locale` +
  date formatting / names / week start, LO12 `shouldEscapeLabels`) with live readouts, then the picker extras
  (LO02–LO07, codes unchanged). New `e2e/examples.spec.ts` smoke test for the page.

### Removed — BREAKING: `DateRangePickerEngine` is no longer exported (2026-11-21)
- **`DateRangePickerEngine` is no longer exported: it only drew the same UI without the custom element.
  Use `<web-daterangepicker>`** (`document.createElement('web-daterangepicker')` + its properties / events —
  every engine option the element supports is an element property of the same name). The engine stays the
  element's internal implementation (rulebook C-CA-37). Docs, `ai/` files and the Data & API example page now
  show the element; the stale engine-options / `customStrings` sections are gone from API.md (UI strings are
  `labels`).

### Changed — a staged change is discarded on leaving the field / Escape (2026-11-21)
- **`commit-mode="apply"` / `"manual"`: a staged change (a typed date, an emptied text / ✕ clear, a calendar pick)
  is now DISCARDED when the focus leaves the field (Tab / a click elsewhere) or on Escape — also while the calendar
  is closed.** Discard = the same path as closing without commit: selection, input text, ✕ and placeholder back to
  the committed value, no `change`. Before, a change staged with the calendar closed stayed staged (and was
  committed by a later Apply / `commit()`). The field is the input + its calendar: moving the focus into the
  calendar, its controls, the year / month selectors or the Apply button is not leaving, and the Apply button
  still applies. A click whose own handler calls `commit()` (an app's button) commits before the discard runs.
  Unchanged: Enter = Apply in `apply`; `manual` commits only via `commit()`; `selection` commits at once.

### Fixed — multiple mode: closing without Apply discards the staged days (2026-11-20)
- **`selection-mode="multiple"` with `commit-mode="apply"` / `"manual"`: closing without Apply / `commit()` now
  restores the committed dates / ranges** (documented rule: closing without commit discards) — before, the toggled
  days stayed selected (and were committed by the next Apply). The text ("N selection(s)"), the ✕ and the reopened
  calendar follow the committed set, also for a change staged while the calendar was closed (✕, emptied text).
- A programmatic `selectedDates` / `selectedRanges` / `selectedDate` / `selectedTime` / `selectedDatetime`
  assignment is the committed selection a later discard returns to (like `value`) — before, a discard reverted to
  the selection committed before the assignment.

### Fixed — a discarded staged change restores the input text (2026-11-20)
- **`commit-mode="apply"` / `"manual"`: closing without Apply / `commit()` now restores the input TEXT too** —
  an emptied text / ✕ clear or a typed date that is discarded shows the committed value again (placeholder and
  ✕ follow it). Before, the selection was restored but the text stayed as typed (blank) when the change was
  staged while the calendar was closed (the text captured on the next open was the staged one).

### Fixed — clearing is a change (2026-11-20)
- **Emptying the input text, the footer Clear and the input ✕ now commit the cleared value**: `el.value` and the
  submitted form field become empty and `change` fires once (`formattedValue: ''`, no date fields) — before,
  only the selection was cleared and `el.value` / the form kept the old value with no `change` (the ✕ refreshed
  the form value but fired no `change`). A `beforeSelectCallback` returning `null` clears the same way. In
  `commit-mode="apply"` / `"manual"` the clear is staged like a pick (Apply / Enter / `commit()` commit it,
  closing without commit restores the value); clearing an already empty value fires nothing. The ✕ no longer
  counts as an outside click (it closed the calendar, discarding a staged clear).
- **Opening the calendar on a committed range no longer fires `change`** (the input's range text was re-parsed
  and re-committed on every open).

### Fixed — a typed single date becomes the value (2026-11-20)
- **Typing a complete, valid single date into the input now commits it like a day click**: `el.value`, the
  submitted form field and `change` follow (before, the calendar showed the date but the value stayed empty
  after Enter / Tab). `beforeSelectCallback` runs for it (adjust / reject), as it already did for a typed range.
  In `commit-mode="apply"` / `"manual"` the typed date is staged like a clicked one, so Apply / `commit()`
  commits it (before, they committed nothing); Enter in the input confirms a staged pick in `apply` (= Apply).
  An incomplete or impossible date (`2026-02-30`) changes nothing.

### Changed — BREAKING: an unset `date-format-mask` follows the locale (2026-11-20)
- **BREAKING (visible): with no `date-format-mask`, the shown date is the browser's format for the effective
  locale, no longer a fixed `YYYY-MM-DD`.** The mask comes from core `/locale` `getLocaleSettings().dateFormat`:
  the page-wide `window.components.locale.dateFormat` when the page set one, else derived from `Intl` for the
  element `locale` → page locale → browser language (`cs` → `17. 11. 2026`, `de` → `17.11.2026`, `en-US` →
  `11/17/2026`, `en-GB` → `17/11/2026`). Set `date-format-mask="YYYY-MM-DD"` (or page-wide
  `window.components.locale.dateFormat = 'YYYY-MM-DD'`) to keep ISO. An explicit mask always wins; the submitted
  value (`value-format` / `value-format-mask`) is unchanged (ISO).
- The `date-format-mask` input is now nullable (no default); the derived placeholder hint follows the effective
  mask. A locale change (`locale`, the page-wide locale, `languagechange`) re-writes the shown text and the hint.
- The mask engine takes any literal text around the parts: multi-character / spaced separators and a leading or
  trailing literal (`DD. MM. YYYY`, `YYYY. MM. DD.`, `DD.MM.YYYY г.`) format, type (the separator key, auto-pad,
  the literal inserted after each complete part) and parse (`value` / typed text; the literal text between the
  digit groups is lenient — `17.11.2026` reads in a `DD. MM. YYYY` field). A `datetime` value whose date holds
  spaces (`17. 11. 2026 14:30`) parses too. `maxLength` is now the real full-date length (`D.M.YYYY` was short).
- The engine exposes the effective mask as `dateFormatMask` (getter); `DatePickerOptions.dateFormatMask` is
  `string | null`.

### Added — `translateCallback` (2026-11-20)
- **New input `translateCallback(ctx)`** (property, `on: 'update'`): this picker's own label translator (core
  `/locale` `createLabels`). Asked for every label key the instance `labels` did not set, BEFORE the page-wide
  `window.components.locale.translateCallback` — one picker needs no page setup. `ctx` = `{ component, key (full),
  template, params, locale }`; return a string, or `null` / `undefined` = not mine (the page-wide callback decides).
  Changing it re-renders the labels like a `labels` change (the time picker headings rebuild, selection kept).
- The engine (`DatePickerOptions.translateCallback`) passes it to `createLabels` (`getTranslateCallback`), so an
  engine without the element asks it too. `LabelTranslateContext` / `TranslateCallback` types are re-exported.

### Added — `renderIconCallback` (2026-11-20)
- **New input `renderIconCallback(name, ctx)`** (property, `on: 'update'`): this element's own icon hook (core
  `renderIcon`, SPEC §12.33). Asked for an action-button `icon` string that is not markup and not a built-in name,
  BEFORE the page-wide `window.components.renderIconCallback` — one picker needs no page setup. Return markup
  (`''` = no icon), or `null` / `undefined` = not mine (the page hook decides). `ctx` = `{ component, element,
  prefix: 'drp', item }` (both hooks get it now; the page hook used to get no `element` / item). Changing it
  re-renders the action bar in place.
- `.drp__icon` rule (`flex: none`, font size inherited) so an icon-font `<i>` sits like the masked built-in glyph.

### Changed — the core icon order (2026-11-20)
- **BREAKING: a one-word icon that is NOT a built-in name is now an icon-font class, not a mask** (core rc25).
  Action-button `icon` / `getIconCallback` strings resolve: markup (`<…`) → raw; a built-in name (`check`, `close`,
  `settings`, `delete`, … — core `BUILT_IN_ICON_NAMES`, the `--base-icon-*` glyphs) → masked `.km-icon`, never sent
  to a hook; the element's `renderIconCallback`, then the page-wide one; ASCII class names → `<i class="drp__icon
  fa-solid fa-star" aria-hidden="true">`; anything else → escaped text. Before, `'star'` rendered a
  `--base-icon-star` mask; now it renders `<i class="drp__icon star">`. Use a built-in name, markup, or map the name
  in `renderIconCallback`.

### Changed — BREAKING: flat `<elementType>.<name>` label keys (2026-11-19, core 1.0.0-rc25)
- Every `labels` key is now flat `<elementType>.<name>` (the Keenmate-wide shape, core `/locale`). The instance
  `labels` takes the short key (`buttons.today`) or the full one (`web-daterangepicker.buttons.today`); English
  defaults are unchanged. `renderSummaryCallback`'s `ctx.labels` carries the new keys.
- The old `clear` key fed two surfaces; it is split into `buttons.clear` (the footer button caption) and
  `ariaLabels.clear` (the input ✕'s ARIA label), both `Clear` by default.
- One text, one key: `ariaLabels.*` stay only where nothing visible names the element — the input ✕
  (`ariaLabels.clear`), the sheet / message ✕ (`ariaLabels.close`), the loaders (`ariaLabels.loading`); every
  button that shows text is named by its visible text (no `aria-label`, no twin key). No key removed. An
  `ariaLabels.<name>` nobody set follows a customized sibling with the same `<name>` (core twin fallback): a
  translated `buttons.clear` also names the input ✕ unless `ariaLabels.clear` is set.
- Page-wide labels are ONE flat dictionary of full keys:
  `window.components.locale.labels = { 'web-daterangepicker.buttons.today': 'Dnes' }` (the nested
  `{ 'web-daterangepicker': { … } }` shape is ignored). `formatLabelCallback` is replaced by
  `translateCallback({ component, key /* full key */, template, params, locale })`.

  | Old key | New key |
  |---|---|
  | `today` / `apply` / `now` | `buttons.today` / `buttons.apply` / `buttons.now` |
  | `clear` | `buttons.clear` (footer button) + `ariaLabels.clear` (input ✕) |
  | `close` | `ariaLabels.close` |
  | `preview` | `labels.preview` |
  | `day` / `days` / `night` / `nights` | `labels.day` / `labels.days` / `labels.night` / `labels.nights` |
  | `selectionCount` | `labels.selectionCount` |
  | `time` / `am` / `pm` | `labels.time` / `labels.am` / `labels.pm` |
  | `hours` / `minutes` / `seconds` | `labels.hours` / `labels.minutes` / `labels.seconds` |
  | `fullscreenTitle` | `headers.fullscreen` |
  | `valueFormatError` | `errors.valueFormat` |
  | `loading` | `ariaLabels.loading` |

### Added — `shortcut` on action buttons (2026-11-18, core 1.0.0-rc25)
- An `actionButtons` item takes the standard `/actions` **`shortcut`** field (`'Mod+T'`, `'Shift+C'`, `'m'`;
  `Mod` = ⌘ on Apple, Ctrl elsewhere). The button shows it as a keycap after its label
  (`<kbd class="drp__button-shortcut">`, core `formatShortcut`; `--drp-button-shortcut-color` /
  `-font-size`; hidden on the full-screen sheet), and the chord runs the button — the same path as a click (locks,
  `beforeActionCallback`, `onClick`, built-in, `action` event) — while the picker is open and keyboard-active
  (core `matchesShortcut`). A plain-key shortcut (no Ctrl / Alt / Meta) is skipped while typing in the input
  (`isTypingTarget`); a disabled or hidden button doesn't run. A button's shortcut beats the picker's own keys
  (`t`, PageUp / PageDown, …). Single chords only (no `'g f'` sequences).

### Changed — day / badge tooltip on core `createTooltip` (2026-11-18, core 1.0.0-rc25)
- **Added (accessibility): the day tooltip shows on keyboard focus too** — a day that receives focus (Tab into
  the grid, arrows) shows its tooltip, the same as on hover; a focused day keeps it while the pointer moves away,
  and **Escape** hides it (WCAG 1.4.13). The tooltip is `role="tooltip"` and the day / badge gets
  `aria-describedby` while it shows.
- Internal: the engine's own tooltip layer (one shared element over `anchor()`, capture-phase
  mouseenter / mouseleave, the touch tap-toggle branch in the click handler) is gone — ONE delegated core
  `createTooltip` over the calendar serves every `.drp__day` / `.drp__badge-cell` with `data-tooltip` (content =
  that HTML, read at every show; `dayTooltip` / `badgeTooltip` members and `getDayTooltipCallback` /
  `getBadgeTooltipCallback` unchanged). Same classes (`.drp__tooltip`, `--visible`, `-arrow`; the HTML now sits
  in a `.drp__tooltip-content` box), `--drp-tooltip-*` variables, shown at once (no delay) as before. Touch: a tap
  toggles a badge's tooltip (core `shouldToggleOnTap`), days show none on hover-less devices — as before.
- Differences: the tooltip element is mounted only while shown (not kept hidden in the container); it fades in
  and out through core (`TOOLTIP_CSS`, `--base-duration-fast`; `data-placement` carries the resolved side); it follows its day while shown
  (autoUpdate). The engine's internal `showTooltip(element, html)` is removed (`hideTooltip()` stays).

### Changed — render callbacks through core `renderSlot` (2026-11-18, core 1.0.0-rc25)
- `renderDayCallback`, `renderDayContentCallback` and `renderSummaryCallback` read their result by core's one
  rule (`renderSlot`): a string is HTML, a Node (element, fragment) is mounted, `null` / `undefined` draws the
  default, `false` hides it.
- **BREAKING:** `renderDayCallback` returning `false` now empties the day's content (the cell stays clickable);
  before, `false` was ignored and the day number showed.
- **BREAKING:** `renderDayContentCallback` returning `false` now hides the day's content, number included (before:
  nothing added). Its content now sits in a `.drp__day-extra` box (`display: contents`) after the number — a
  selector that expected it as a direct child of the day's `<slot>` needs the extra step.
- **BREAKING:** `renderSummaryCallback` returning `null` / `undefined` now draws the default summary (before: an
  empty block / the text `undefined`); `false` hides the summary block (before: the text `false`).
- API.md regenerated: the `labels` row now carries the page-wide labels chain (the source was updated with
  `createLabels`, the generated docs were not).

### Changed — the year / month selectors close through core's overlay tree (2026-11-18, core 1.0.0-rc25)
- The rolling year / month selectors (per column and unified) are core overlays (`registerOverlay`): a click
  outside the open selector closes it (as before — now also a click on another column's header or nav), and
  **Escape now closes the selector first**, then the picker on the next press (one level per press). Opening
  a selector joins the picker's `overlay-group` (it is the floating calendar's child, so the calendar stays).
- The private outside-click manager (`src/modules/click-events`) is removed.

### Fixed — keyboard moves in the day grid honour `beforeScrollCallback` again (2026-11-18, core 1.0.0-rc25)
- With real focus in the day grid, an arrow move scrolls the day into its container through the picker's own
  scroll path (core `createRovingFocus` `shouldScroll` gate): `beforeScrollCallback` runs (`source: keyboard`),
  `false` skips the scroll, returned options replace the defaults, `--drp-scroll-behavior` applies. Focus never
  scrolls the page.

### Accessibility — the day grid is an ARIA grid with core roving focus (2026-11-18, core 1.0.0-rc25)
- Each month's day matrix is a WAI-ARIA `grid` (named by the month + year), weekday names are
  `columnheader`s (`abbr` / name = the full weekday), weeks are `row`s, days are `gridcell`s with
  `aria-selected` (picked day, range ends and the days between), `aria-current="date"` (today) and
  `aria-disabled` (disabled days). Badge rows are `presentation`.
- The grid is ONE tab stop (core `createRovingFocus`): Tab lands on the keyboard position (else the selected
  day, today, the first enabled day); the arrows move REAL focus between days, disabled and neighbour-month
  cells are skipped, Left / Right follow the writing direction. An arrow past the week or month edge,
  PageUp / PageDown, **Shift+PageUp / Shift+PageDown (new: the same month a year back / forward)**, Home / End,
  Ctrl+arrows, `t`, Enter / **Space (new: picks the focused day)** and Tab between month columns keep their
  behaviour inside the grid. Picking a day or pressing Escape with focus in a floating calendar returns
  focus to the input.
- Unchanged: opening a floating calendar keeps focus in the input, and the keys still drive the calendar
  from there (the highlighted day, no DOM focus). Clicking a day now focuses it (it is focusable).
- A disabled day carries `aria-disabled="true"` — test tools that refuse to click disabled controls
  (Playwright's actionability check) need `force` to click it.

### Changed — action-button icons through core `renderIcon` (2026-11-18, core 1.0.0-rc25)
- **BREAKING (visible):** an action item's `icon` is read by core's one icon rule (`renderIcon` + `ICON_CSS`):
  markup (`<svg…>`, `<img…>`, `<i class="…">`) is inserted as HTML; an ASCII name (`gear`, `ok`, `x`) is a
  masked glyph from the page's `--base-icon-<name>` token in `currentColor` (`.km-icon.drp__icon.drp__icon--<name>`,
  nothing drawn while the token is unset); anything else (an emoji, `★`) stays text. Before, every icon was
  set as text — an ASCII word now draws the named icon instead of the word; put a word in `text`.

### Changed — `el.controller` is core's facade (2026-11-18, core 1.0.0-rc25)
- `el.controller` (and `controller` on every callback context / event detail) is built by core
  `createControllerFacade`: the same members, still the same object across rebuilds, but now **frozen** —
  assigning or adding a property on it is ignored (throws in strict mode). Before the first build, reads
  answer empty values and `reloadMonthData()` a resolved promise, as before.

### Fixed — IME-safe typed input (2026-11-18, core 1.0.0-rc25)
- The typed date input, the `typing` open trigger, the inline ✕ visibility and the compact time pills read
  text through core `onTextInput`: half-composed IME text (Japanese / Chinese / Korean, phone suggestions) is no
  longer masked or acted on — the result is applied once, on `compositionend`. Keydown handlers (input mask,
  calendar keys, time pills) ignore the IME's own keys (`isImeEnter`), so confirming a candidate with Enter no
  longer picks a day or commits a pill.

### Added — page-wide labels through core `/locale` (2026-11-18, core 1.0.0-rc25)
- Labels resolve through core `createLabels`: instance `labels` → page-wide
  `window.components.locale.labels['web-daterangepicker']` → English. Assigning `window.components.locale`
  re-renders live pickers (core `localeChanged()`; the time picker rebuilds, the selection survives);
  `formatLabelCallback` and `window.components.security.shouldEscapeLabels` apply. `{count}` is passed as a
  number — shown locale-formatted, raw to `formatLabelCallback`. The own `resolveLabels` / `formatLabel` are gone.

### Changed — locale and paste through core (2026-11-18, core 1.0.0-rc25)
- **Page-wide locale:** `locale="auto"` (the default) now resolves through core `/locale` — the page-wide
  `window.components.locale` first, then the browser language. `window.components.locale = { locale: 'cs-CZ' }`
  localizes every picker without its own `locale`; a page-wide `weekStartDay` applies when `week-start-day`
  is `auto`. Assigning a new page-wide locale re-renders live pickers (the selection survives).
- Week start, month and weekday names come from core `getLocaleSettings` / `getMonthNames` /
  `getWeekdayNames`; the own `Intl` helpers are gone.
- Paste into the input reads the text through core `readPasteText` (line breaks normalized).

### Removed — `compact-below` (2026-11-17)
- **BREAKING:** the `compact-below` attribute / `compactBelow` property is gone — core's responsive
  `container` axis does the same, the way every Keenmate component does it. Before:
  `compact-below="520"`. After: `responsive='{"container":{"narrow":{"visibleMonthCount":1,"isTodayButtonShown":false,"isClearButtonShown":false}}}'`
  plus `--base-container-narrow: 520px` on the element for a line other than the default 480px. The
  first build is already narrow (no wide flash), and the selection survives the rebuild.

### Changed — core modal session, form inputs, announcements, z-index tiers (2026-11-17, core 1.0.0-rc25)
- **Modal presentation is a core modal session** (`startModalSession`): the page behind the centered
  calendar is `inert`, Tab stays inside the calendar, focus moves into it on open (a keyboard open still
  hands focus back to the input on close), Escape / Back / the backdrop close it, page scroll is locked.
  The tap that opens it on `pointerdown` has its trailing click swallowed by core (`isOpenedByPointer`);
  the full-screen sheet uses core `guardGhostClick`. The own ghost-click and trailing-focus code is gone.
- **Hidden form inputs** are written by core `createFormInputs` (same output: one `name` input, one
  `name[]` input per value for `value-format="array"`, no `id`, `disabled` with the control).
- **Messages are announced** to screen readers through core `announce()` (the page-wide live region):
  `showMessage` / a validation message reads its text; a `danger` message is assertive.
- **z-index from the page-wide tiers** (`--base-z-*`): `--drp-z-index-dropdown` 9500 → `var(--base-z-dropdown, 7500)`,
  `-modal-backdrop` 9700 → `var(--base-z-modal-backdrop, 6000)`, `-modal` 9800 → `var(--base-z-modal, 7000)`,
  `-fullscreen` 10001 → `var(--base-z-modal, 7000)` (phone sheets are the modal tier), `-tooltip` 10002 →
  `var(--base-z-tooltip, 9000)`. Inside the calendar the rolling selector is 20 (was 100) and the merged ✕ 21.

### Changed — sheet bar variables renamed `--drp-fullscreen-*` → `--drp-sheet-*` (2026-11-15)
- **BREAKING (vars):** the phone sheet's bar / title / ✕ overrides now share the `--<prefix>-sheet-*`
  name every Keenmate component uses (commandpalette `--cp-sheet-*`, dropzone `--dz-sheet-*`, grid
  `--wg-sheet-*`, core `--km-sheet-*`) — the same 19 suffixes. No aliases. Everything else keeps the
  `--drp-fullscreen-*` name (`-bg`, `-text-color`, `-rem`, `-content-padding-*`, `-input-font-size`).
  - `--drp-fullscreen-header-gap` → `--drp-sheet-header-gap`
  - `--drp-fullscreen-header-padding-block` → `--drp-sheet-header-padding-block`
  - `--drp-fullscreen-header-padding-inline` → `--drp-sheet-header-padding-inline`
  - `--drp-fullscreen-header-min-height` → `--drp-sheet-header-min-height`
  - `--drp-fullscreen-header-bg` → `--drp-sheet-header-bg`
  - `--drp-fullscreen-header-border` → `--drp-sheet-header-border`
  - `--drp-fullscreen-title-color` → `--drp-sheet-title-color`
  - `--drp-fullscreen-title-font-size` → `--drp-sheet-title-font-size`
  - `--drp-fullscreen-title-font-weight` → `--drp-sheet-title-font-weight`
  - `--drp-fullscreen-close-size` → `--drp-sheet-close-size`
  - `--drp-fullscreen-close-icon-size` → `--drp-sheet-close-icon-size`
  - `--drp-fullscreen-close-icon` → `--drp-sheet-close-icon`
  - `--drp-fullscreen-close-color` → `--drp-sheet-close-color`
  - `--drp-fullscreen-close-bg` → `--drp-sheet-close-bg`
  - `--drp-fullscreen-close-bg-hover` → `--drp-sheet-close-bg-hover`
  - `--drp-fullscreen-close-border` → `--drp-sheet-close-border`
  - `--drp-fullscreen-close-border-radius` → `--drp-sheet-close-border-radius`
  - `--drp-fullscreen-close-edge-nudge` → `--drp-sheet-close-edge-nudge`
  - `--drp-fullscreen-close-focus-color` → `--drp-sheet-close-focus-color`
- docs/theming.md "Full-screen sheet header" now opens with what a sheet is; the manifest lists the
  19 under the `sheet` category.

### Changed — the full-screen sheet header is core sheet chrome (2026-11-13)
- **The phone sheet's header / title / ✕ now use core's shared sheet chrome** (`SHEET_CHROME_CSS` +
  `createSheetHeader()`, SPEC §12.9; rulebook C-RO-17; needs core `^1.0.0-rc24`): the same look as every
  Keenmate sheet (44px round chip, `--base-icon-close` mask, tap area into the corner). drp's own close /
  header / title rules are gone; the elements carry `km-sheet-header` / `-title` / `-close` (the
  `drp__fullscreen-*` classes stay as layout hooks). `show-fullscreen-input` and the title-less merged
  corner are unchanged (the merged ✕ centres on the effective close size). Visual change: sizes follow
  the base tokens instead of the 12px sheet rem.
- **BREAKING (vars):** the `--drp-fullscreen-header-*` / `-title-*` / `-close-*` variables are now
  **unset-by-default instance overrides** mapped onto core's `--_km-sheet-*` (unset = page-wide
  `--km-sheet-*` / base tokens). `--drp-fullscreen-header-padding` / `-padding-v` / `-padding-h` are
  replaced by `--drp-fullscreen-header-padding-block` / `-padding-inline`; new `--drp-fullscreen-title-font-weight`,
  `-close-icon`, `-close-focus-color`. See docs/theming.md "Full-screen sheet header".

### Fixed — closing the full-screen sheet / modal kept the page scroll (2026-11-13)
- **Closing the phone full-screen sheet or the tablet modal no longer jumps the page to the top**
  (✕, Escape, a pick, `close()`, or the phone Back gesture). The Back entry is now core
  `claimBackEntry()` (needs `@keenmate/web-components-core` `^1.0.0-rc23`; rulebook C-RO-15) instead of
  the private `pushOverlayHistory` / `popOverlayHistory` copy, which pushed its history entry while the
  page was scroll-locked. A DOM move of an open picker keeps the same entry (core adopts it).

### Examples and docs — devkit 1.0.0-rc14 (2026-11-13)
- Devkit `^1.0.0-rc14`: API tables stack into cards on a phone (the logging categories table is a
  `reference-table` now, the localization weekday grid keeps scrolling), and every code block is plain text
  in `.code-block[data-language]`, highlighted at build time — the hand-made highlight spans and
  examples-data-api's own Copy buttons / `copyCode` are gone (two snippets there rendered a raw `<br>` /
  `<div>` as markup; they show it as code now).
- Reference fixes: DA events drop the non-existent `select` event and add `open` / `close` /
  `value-format-error`; `value` is `string | string[]` (what the form submits) and moves out of Methods;
  `showMessage` takes `variant` (info / success / warning / danger), not `type`; `whenReady()` added. AB15
  adds `icon` / `getIconCallback` and corrects the click order (`onClick` → built-in → `action` event).
  TH24 lists `--drp-clock-number-rim-color` / `-rim-width` instead of the removed `-bg-selected` /
  `-color-selected`; the modal widths are `100dvw`-based; LG categories carry their `DRP:` prefix.

### Internal — core 1.0.0-rc24 (2026-11-15)
- core `^1.0.0-rc24` (was `^1.0.0-rc22`).

### Internal — core 1.0.0-rc22 (2026-11-13)
- **Requires `@keenmate/web-components-core` `^1.0.0-rc22`** (was `^1.0.0-rc21`).

### Added — tooltip width variables (2026-11-11)
- `--drp-tooltip-width` (`auto` = shrink-to-content; a length = fixed box, pair with
  `--drp-tooltip-max-width: none`) and `--drp-tooltip-min-width` (`0`; a floor that still grows up to max-width)
  next to the existing `--drp-tooltip-max-width` (`200px`). One surface: day, badge and action-button tooltips.
  Same model as web-treeview's `--wtv-tooltip-*`.

### Examples and docs — tooltip width + custom-tooltip demos (2026-11-11)
- docs/theming.md "Tooltip width" table; TH24 lists the tooltip tokens.
- BT07 (Badges & Tooltips): width / min-width / max-width controls; the booking tooltip is selection-aware
  (bold date, italic rate line, a "click to check in / ✓ Check-in / In your stay / Sold out" chip from the
  callback's `isStartDate` / `isInRange` / `element` context); the events tooltip carries a "today / in N days /
  ✓ Selected" chip. Display-only content (no buttons / links).

### Changed — BREAKING — `data-theme` is the only per-instance theme switch (2026-11-10)
- `data-bs-theme` on the `<web-daterangepicker>` element itself no longer forces its scheme; use `data-theme`
  (the switch every KeenMate component shares). Bootstrap's `data-bs-theme` on `<html>`, `<body>` or a
  `theme-source` section is unchanged (core detects it).

### Fixed — dark mode (2026-11-10)
- The fullscreen close button's hover (`--drp-fullscreen-close-bg-hover`) and the disabled-day stripes were black
  on a dark calendar (invisible); both are `light-dark()` now.

### Changed — the calendar gap is `--base-dropdown-offset` (2026-11-09)
- **The floating calendar opens 4px below the input instead of 8px** — the gap is now the
  page token `--base-dropdown-offset` (`@keenmate/base-css-variables` ^2.0.1), the one
  field → panel gap of every KeenMate component; core's anchor reads it on the input (no
  hard-coded offset left). To keep the old look: `web-daterangepicker { --base-dropdown-offset: 8px; }`
  (page-wide, per section or per element). The day / badge tooltip keeps its own 6px.

### Changed — core 1.0.0-rc20 alignment (**BREAKING**, 2026-11-09)
- **Depends on `@keenmate/web-components-core@^1.0.0-rc21`** (was `^1.0.0-rc15`).
- **`showMessage(content, { variant })`** — the message kind is `variant` with the
  `--base-*` contract's role names (`info` | `success` | `warning` | `danger`; rulebook
  C-NC-13, the same as web-multiselect): `{ type: 'error' }` → `{ variant: 'danger' }`,
  `ShowMessageOptions.type` → `variant`, the exported type `MessageSeverity` →
  `MessageVariant`, the class `.drp__message--error` → `.drp__message--danger` and the
  tokens `--drp-message-error-bg` / `-color` / `-border` → `--drp-message-danger-*`.
  No aliases.
- **The default loader is `.drp__loader`** (core rc18 renamed its default
  `<prefix>-loader` class). The component's CSS still styled `.drp-loader`, so the
  default loader had been an empty, unstyled span since the core upgrade; page CSS
  that targets `.drp-loader` must follow. The `--drp-loader-*` tokens and the
  `drp-loader-spin` keyframes keep their names. The page-wide hook is
  `window.components.renderLoadingCallback` (the docs still said `renderLoaderCallback`).
- **`calendar-placement` is a closed set** (`toEnum`): an unknown
  value is refused (warns, `input-rejected`, keeps the previous one) instead of
  reaching the positioning engine.
  `calendar-placement` stays nullable (unset = `bottom-start`).
- **Malformed `week-start-day`, `disabled-weekdays`, `month-names`, `weekday-names`
  are refused through core** (warn + `input-rejected`, the previous value stays). They
  were dropped silently or warned on the component's own logger; `disabled-weekdays`
  with one bad segment (`"1,9"`) used to keep the good ones and is now refused whole.
- **Close on scroll follows core's popover rule:** only a scroll that moves the input
  (the page, or a scroll container around the picker) closes the floating calendar —
  a scroll of an unrelated panel elsewhere on the page no longer does. Escape closes
  one level per press: while a compact time field is being edited, Escape reverts the
  edit and keeps the calendar open (it used to close it too).
- **`DateRangePickerConfig` lists exactly the element's inputs** (type-only): the
  engine wiring (`onChange` / `onAction` / `onMonthChange` / `onOpen` / `onClose`,
  `hostElement`, `controller`, `isRtl`, `container`) is no longer part of it — those
  stay on `DatePickerOptions` for the standalone engine. `calendarPlacement` is typed
  as core's `Placement`, `inputSize` as `'xs' | 'sm' | 'md' | 'lg' | 'xl'`.
- **The tag is defined by `registerComponent()` in the package entry only**; importing
  `web-component.ts` on its own no longer defines it (the package exports only the entry).
- **`readonly` follows native readonly** (core SPEC §6.4): it locks the `selection`,
  `actions` and `open` aspects — no day / time picks, typing, Today / Now / Clear / Apply or
  action buttons, the floating calendar doesn't open — but month navigation stays live (an
  inline calendar can be browsed), the input stays focusable and the value is submitted.
  It used to be a full lock (all four aspects). `lockedAspects` under `readonly` is
  `['selection', 'actions', 'open']`; removing `readonly` releases only those (an explicit
  `lock('navigation')` survives). For the old behaviour call `el.lock()`.
- **`disabled` disables the calendar too** (core SPEC §6.4): an inline calendar turns
  `inert` (no clicks, not focusable) and greys out (`.drp__picker--disabled`,
  `--drp-disabled-opacity`); an open floating calendar closes. It used to disable only the
  text input, so an inline picker stayed fully interactive.

### Added — core 1.0.0-rc20 alignment (2026-11-09)
- **Page-wide custom CSS.** `window.components['web-daterangepicker'].customStyles`
  (a CSS string; an `@import url(…)` works — one file for every picker) or
  `.getCustomStylesCallback(ctx)` (per picker, from its context) styles every picker on
  the page; a picker's own `custom-styles` / `getCustomStylesCallback` comes after it
  and wins. Assigning it updates every live picker. An `@import`ed font is also linked
  in the document head, so icon fonts work inside the shadow root. Demo: theming TH27.
- **Typed input properties:** every input is a typed property on
  `WebDaterangepickerElement` (`el.selectionMode`, `el.isDisabled`, `el.inputSize`, …;
  a wrong enum value or an unknown property is a TypeScript error).
- **`beforeScrollCallback`** (rulebook D-CA-5 / C-CA-6): runs before every scroll the
  picker does on its own — a keyboard move bringing the focused day into view
  (`source: 'keyboard'`), a time roll centring its value on open (`'open'`) or after a
  pick (`'select'`). `false` skips it; `{ block, inline, behavior }` replaces the
  defaults. Types `BeforeScrollContext`, `BeforeScrollResult`,
  `DateRangePickerScrollSource`, `DateRangePickerScrollOptions`. Demo: events EV07.

### Fixed — core 1.0.0-rc20 alignment (2026-11-09)
- **A disabled picker no longer submits its value.** The light-DOM hidden form inputs
  are `disabled` while the picker is (its own `disabled` or a disabled `<fieldset>`),
  like a native control; enabled again, it submits.
- **`week-start-day="auto"` follows the `locale` input.** It read the browser language
  even with `locale` set (`locale="de"` started the week on Sunday in an en-US browser);
  a live `locale` change moves it too.
- **The page scroll lock is core's `lockBodyScroll()`** (modal / full-screen sheet):
  shared with every KeenMate component on the page, it pins the body (iOS touch scroll
  included) and clamps `<html>` `overflow-x`, so a page wider than the phone no longer
  zooms out and shrinks the sheet.
- **The resize close no longer leaks.** A module-level resize handler was shared by
  every picker, so a second floating picker could leave the first one's listener behind.
- **Keyboard navigation scrolls only the calendar.** The focused day is brought into
  view with core `scrollIntoContainer()` (the one scroll container around it) instead of
  `scrollIntoView()`, which also scrolled the page behind a floating calendar.
- **Safari:** `-webkit-user-select` next to `user-select`, so the calendar's text
  selection suppression (drag across days) and the summary's opt-in apply there too.
- A page control that calls `el.open()` while the calendar is open keeps it open
  through its click (core decides the outside click when the click ends).
- **Calls from code work under a lock / `readonly` / `disabled`** (core SPEC §6.4):
  `controller.prevMonth()` / `nextMonth()` were refused while `navigation` was locked
  (the lock's own docs promised the programmatic API stays live). Opening is the one
  exception: `open()` / `toggle()` don't open under the `open` aspect, `readonly` or
  `disabled` (like a native `showPicker()`).
- **Time rolls land instantly when they centre.** The centring on open asked for
  `behavior: 'auto'`, which defers to the rolls' `scroll-behavior: smooth`, so the items
  were still moving when the user (or a test) clicked one — the click could land
  between items and the hour was lost.
- **Keyboard: crossing a month edge left two focused days** (the re-render restored the
  old index next to the new one).
- **Attribute values are escaped with core `escapeHtml`** (`& < > " '`): the own copy
  didn't escape `'`, and the day / badge `data-tooltip` escaped only `"` (an `&amp;` in a
  tooltip came back as `&`); the day / badge classes from the data are escaped too.
- **Safari: the compact time pills are editable.** WebKit doesn't focus a
  contentEditable `<button>` and can't select inside a shadow root, so a tapped pill got
  no caret (typing went nowhere, Escape closed the calendar). The pills are focusable
  `<span role="button" tabindex="0">` now (page CSS that targeted `button.drp__compact-pill`
  must drop the element name); where select-all can't land, editing starts from an empty
  pill (typing replaces the value, Escape restores it).

### Internal — core 1.0.0-rc21 (2026-11-09)
- `escapeHtml` is imported from the core main index (was `@keenmate/web-components-core/search`).
- e2e: the WebKit "close-on-scroll ignores the opening scroll" test passes again (core's
  scroll close takes the focus scroll WebKit makes after opening as the new baseline);
  its expected-failure marker is gone.

### Internal — core 1.0.0-rc20 alignment (2026-11-09)
- The calendar is a core `createPopover()` (kept mounted, anchored only when floating):
  the overlay tree (group exclusivity, nested overlays, Escape, outside click), the
  scroll / resize close and the anchoring are core's. Removed the own scroll-event
  manager, outside-click close, Escape handler, `clearFloatingGeometry`, the
  `registerOverlay` wiring and the own body-overflow lock. `driftCallback` → `onDrift`,
  `PointerType` → `PointerAccuracy` (core renames).
- Custom CSS is the canonical core adoption (`createCustomStyles`, rulebook C-CA-15);
  the dev-only `--drp-*` typo lint runs through its `onApply`.
- The own `escapeHtml` is gone (core `@keenmate/web-components-core/search`); the time
  rolls centre through core `scrollIntoContainer()`.
- `DateRangePickerEngine.injectGlobalStyles()` adopts the stylesheet with core
  `adoptStyles(document)` (idempotent; `force` is ignored); hover detection reads
  core `getEnvironment().canHover`.
- e2e: Chromium + Firefox + WebKit. Engine-conditioned skips: the phone action-buttons
  spec needs Chromium's `--blink-settings`; the overscroll-behavior check is skipped
  where the engine lacks it (Playwright WebKit on Windows).
- `VALIDATION-NOTES.md`: C-BV-6 (`--drp-fullscreen-input-font-size` is an input variable).

### Changed — two exported type names (**BREAKING**, type-only, 2026-11-04)
- `MessageType` → `MessageSeverity` (`ShowMessageOptions.type`), `MonthData` → `MonthDataResult` (the
  `getMonthDataCallback` result). The shapes are unchanged; only TypeScript imports need the new names. No
  aliases are kept: the rulebook's closed suffix set forbids `*Type` / `*Data` export names.

### Fixed — modal and calendar sizing use dynamic viewport units (2026-11-04)
- The modal's `max-height` was `100vh - gap`. On mobile, `vh` includes the area behind the URL bar, so a tall
  modal's Apply row could sit under it. It is now `100dvh`. The full-screen sheet's width, the modal
  `max-width` / xs–sm widths and `--drp-calendar-max-width` use `dvw` too.
- `--drp-fullscreen-close-slot` is gone. It was set on an internal class, so a value on the host never
  reached it. The title-less full-screen header now reserves `--drp-fullscreen-close-size` + 2 ×
  `--drp-fullscreen-header-gap` directly (same result). The modal width tiers are a desktop-first
  `max-width` cascade (same widths at every viewport).

### Internal — examples site on @keenmate/web-components-devkit (2026-11-03)
- The 11 example pages are devkit fragment pages and `index.html` renders from the page registry
  (`renderExamplesIndex`); the devkit adds the header, chapter nav, copy-links, theme switch (light / dark /
  auto) and Ctrl+K chapter search. Removed the local copies `examples-shared.css`, `examples-chapter-nav.js`,
  `plausible-snippet.html`, `scripts/check-variable-manifest.mjs` (→ `kmwc check-vars`, same internals) and
  `make.bat` (the generated Makefile runs in Git Bash).
- `vite.config.ts` / `playwright.config.ts` use the devkit presets on Vite 7 (was 5). The library output is
  unchanged (`dist/web-daterangepicker.js` / `.umd.js` / `style.css`, UMD global `WebDaterangepicker`, types
  from `tsc`). Dev server 12200, preview 12201, examples image 12210 — the registry's port block.
- Dockerfile, nginx.conf, Makefile and the CLAUDE.md devkit block are generated by `kmwc sync`; the image builds
  the static site with `npm run build:examples`. New scripts: `build:examples`, `preview:examples`, `doctor`,
  `check:pages`; repo-only Make targets live in `Makefile.local`.
- Every page fits a 320px phone (`kmwc check-pages`: 18 overflow problems before, 0 now). Page fixes: the theming
  page's font-link input, the 150% / 200% inline calendars and the typography demo's inline calendar scroll in
  their own row; the responsive page's resizable frame no longer forces 300px.
- `component-variables.manifest.json` documents `--drp-fullscreen-input-font-size` (an input: read with the
  header-title size as fallback, never declared). `API.md` regenerated (core's `defer` / `theme-source` /
  `responsive` inputs were missing).

### Changed — four flag attributes read their value (**BREAKING**, 2026-11-02)

- **`enable-unified-navigation`, `unified-header-interactive`, `fullscreen-autofocus`,
  `show-fullscreen-input`** now read the attribute's value: `x="false"` / `"0"` / `"no"` / `"off"` is
  `false` (it used to be `true` — any value counted, the native-HTML presence rule). Absent stays
  `false`, a bare attribute or `"true"` stays `true`, an unrecognised value warns and keeps the
  previous one. Matters for frameworks that render `x={flag}` as `x="false"`. `disabled` /
  `readonly` keep the presence rule (the browser reads them that way).

### Changed — dependencies (2026-11-01)

- Depends on the published `@keenmate/web-components-core@^1.0.0-rc15` (was the local `file:` link).

### Changed — `presentation` replaces `mobile-presentation` and `positioning-mode="modal"` (**BREAKING**, 2026-10-30)

- **`mobile-presentation` / `mobilePresentation` → `presentation`** (attribute and property; same values:
  `auto` | `floating` | `modal` | `fullscreen`; still reflects). No alias.
- **`positioning-mode` is now `inline` | `floating` only.** `modal` moved to `presentation`, so
  "where the calendar lives" (`positioning-mode`) and "how a floating picker opens"
  (`presentation`) are separate axes. `presentation` applies only to a floating picker;
  `inline` ignores it. `positioning-mode="modal"` is now an invalid value (warns, keeps
  the previous / default `floating`).

  | Before | After |
  |---|---|
  | `positioning-mode="modal"` | `presentation="modal"` (modal on every device) |
  | `mobile-presentation="fullscreen"` | `presentation="fullscreen"` |
  | `el.mobilePresentation = 'auto'` | `el.presentation = 'auto'` |

  `auto` (default) keeps the built-in ladder: phone → `fullscreen`, tablet → `modal`,
  desktop → `floating`.
- **Engine (standalone `DateRangePickerEngine`):** `DatePickerOptions.positioningMode` is
  `'inline' | 'floating'`; the engine starts with the `floating` presentation — call
  `engine.setPresentation('modal')` for the old modal mode.
- Core `MobilePresentation` → `Presentation` (re-exported as a type).

### Added — responsive rules (core SPEC §6.7, 2026-10-30)

- Every `<web-daterangepicker>` takes core's responsive rules: a `{ device, breakpoint }` map or a callback
  returning a partial config, page-wide (`window.components.responsive*`), per tag
  (`window.components['web-daterangepicker'].responsive*`) or per instance (`el.responsive` /
  `responsive` JSON attribute, `el.responsiveCallback`). An attribute / property set on the
  instance beats page rules; the instance's own rules beat both. Overrides never reflect.
- New types: `DateRangePickerConfig` (the element config), `DateRangePickerResponsiveMap`,
  `DateRangePickerResponsiveCallback` (core `ResponsiveMap` / `ResponsiveCallback` over it),
  `ResponsiveContext` and `Presentation` re-exported.
- The map has two axes (core rc15), both keyed `mobile` / `tablet` / `desktop`: `device` — core
  `classifyDevice` classes, the same ones the `auto` ladder uses — and `breakpoint` — the window
  width (768 / 1024, from the `--base-breakpoint-*` tokens; also `ctx.breakpoint`). Device wins on
  the same key; own widths / combinations go in `responsiveCallback`.

### Changed — loaders draw through the shared core loader (**BREAKING**, 2026-10-29)

- **Every loader** (`showLoader('calendar' | 'message' | 'summary')` and the overlay around
  async callbacks) is drawn by core `renderLoader()`: the new instance
  **`renderLoadingCallback`** property, else the page-wide
  `window.components.renderLoaderCallback`, else the default `<span class="drp-loader">`
  (the `--base-loader-*` contract: a single-colour mask shape). The hook's `ctx.context` is the
  target. `showLoader()` / `hideLoader()` behave as before (single instance per target, the
  summary loader survives re-renders); `hideLoader()` runs a hook's cleanup.
- **Accessibility:** the loader container is `role="status"` with `aria-label` = the new
  **`labels.loading`** (`Loading…`).
- **CSS (BREAKING):** the border-ring spinner is gone. New tokens `--drp-loader-icon` /
  `-rotate` / `-duration` / `-size` chain to `--base-loader-*`; `--drp-loader-size` is now the
  in-block loader (`1.25em`) and the overlay uses the new `--drp-loader-overlay-size` (2×);
  `--drp-loader-color` is the loader's single colour (the accent). **Removed:**
  `--drp-loader-inline-size`, `--drp-loader-border-width`, `--drp-loader-accent`,
  `--drp-loader-spin-duration` (→ `--drp-loader-duration`), the `.drp__loader` inner element
  (→ `.drp-loader`) and the `drp-spin` keyframe (→ `drp-loader-spin`). Under reduced motion
  the contract slows the loader to 1.5s.
- `LoaderRenderContext` / `RenderLoaderCallback` types re-exported from core.
- **Dev dependency:** requires `@keenmate/base-css-variables` `^2.0.0-rc06` (the `--base-loader-*` tokens).

### Changed — form reset and `value` assignment are silent (**BREAKING**, 2026-10-29)

- **`form.reset()` and assigning `value` (property or attribute) no longer fire `month-change`**
  when they move the visible month to the restored / assigned selection — like a native
  `form.reset()` / `input.value`, neither fires anything (`change` was already silent). User navigation and the navigation methods still fire it. Pinned by an e2e test.

### Changed — motion and disabled dimming follow the contract (**BREAKING**, 2026-10-29)

- **Removed `enable-transition` / `isTransitionEnabled`.** Animations are now on by default
  (the `drp__picker--transitions-enabled` class and its gating are gone; nav, action buttons,
  month / year header, rolling items, badges and the modal calendar fade always transition).
  Disable with `--drp-transition-fast: 0s; --drp-transition-normal: 0s` on the component, or
  `--base-duration-*: 0s` page-wide. `prefers-reduced-motion: reduce` is respected:
  transitions go to `0s`, the rolling selector / wheel scroll instantly
  (`--drp-scroll-behavior: auto`), the spinner slows to 1.5s.
- **Durations are the contract's speeds:** `--drp-transition-fast` is now
  `var(--base-duration-fast, 0.1s)` (was a fixed `150ms`); the old 150ms speed is
  `--drp-transition-normal` (`var(--base-duration-normal, 0.15s)`). If you set
  `--drp-transition-fast` for inputs / buttons / nav, set `--drp-transition-normal` instead.
- **Snapped to the contract speeds:** clock face, compact and wheel picker item colors
  `120ms ease` → `--drp-transition-fast` (0.1s) with `--drp-easing-snappy`
  (`--base-ease-standard`); `--drp-modal-transition` `150ms ease-out` →
  `var(--drp-transition-normal) var(--drp-easing-out)` (new `--drp-easing-out` follows
  `--base-ease-out`).
- **Spinner exception:** the loading spinner keeps its 0.8s turn as
  `--drp-loader-spin-duration` (a state indicator, not a transition) — since replaced by
  `--drp-loader-duration` (shared loader contract, above).
- **New:** `--drp-scroll-behavior` (smooth); the wheel's programmatic scroll follows it. It chains
  the contract's `--base-scroll-behavior` (`var(--base-scroll-behavior, smooth)`; `auto` under
  reduced motion), so one page-wide setting governs every component's programmatic scrolling.
- **Disabled dimming:** `--drp-opacity-disabled` → `--drp-disabled-opacity`
  (`var(--base-disabled-opacity, 0.65)`). Disabled rolling-selector years / months use
  `--drp-rolling-item-disabled-opacity` (defaults to it; was a fixed `0.4` → now 0.65, they
  keep their muted color and strike-through).

### Changed — form value model, round 3 (2026-10-28)

Rule (all KeenMate form components): `el.value` is exactly what the form submits; the `value`
attribute is the default (`defaultValue`).

- **BREAKING — the `value` getter returns the submitted value**, not the displayed input text:
  `2026-06-15/2026-06-20` for a range (was `2026-06-15 - 2026-06-20`), a `string[]` for
  `value-format="array"`. The setter accepts the same form, plus ISO and the displayed text
  (lenient, as before).
- **BREAKING — `value-format="iso"` → `"text"`** (`text | json | array`; `text` = one field, default).
- **BREAKING — range mode always submits a LIST of ranges** (one plain range, the pieces of a range
  split around disabled days, or several independent ranges; a lone enabled day of an
  `individual` / `block` breakdown is the range `day..day`):
  - `json`: `[{"start":…,"end":…}, …]` (was a single `{"start":…,"end":…}` object);
  - `array`: one `name[]` field per RANGE, `start{value-separator}end` (was two fields per range,
    start and end) — `stay[]=03.11.2026/10.11.2026`, and it round-trips as ranges;
  - `text`: `start{value-separator}end` per range, ranges joined by `,` (unchanged).
  Single `json` stays `"date"`; multiple `json` is `["d1","d2"]`; an empty selection submits `''` in `text` / `json` (was `null` / `[]`), no field in `array`.
- **BREAKING — a range is always an object in `json`**: a committed range item in `multiple` mode
  is `{"start":…,"end":…}` (was a `["start","end"]` pair), e.g.
  `["2026-06-15",{"start":"2026-06-18","end":"2026-06-20"}]`; the `value` attribute / property
  parses the same form back (the pair form is no longer read).
- **Added — a throwing `getValueFormatCallback` makes the control invalid.** The error is logged
  (`DRP:SELECTION`, error level), the field submits `''`, the host gets `validity.customError` with
  the new `labels.valueFormatError` message (default "The value could not be formatted.") via core
  `setFormatError`, so the form refuses to submit (`invalid` fires instead of `submit`;
  `<form novalidate>` submits `''`). New event **`value-format-error`** `{ error, value }` (`value` =
  the ISO selection snapshot; twin `onValueFormatError`). The next successful format clears it.
  Core's validity API is available on the element: `validity`, `validationMessage`, `willValidate`,
  `checkValidity()`, `reportValidity()`.
- Fixed: with `getValueFormatCallback` set and `value-format="array"`, the callback's single value
  is submitted under `name` (was `name[]`), matching `el.value` (a string).
- **Added `value-format-mask`** — how each date is written in the submitted value (default ISO
  `YYYY-MM-DD` / `HH:mm[:ss]` / `YYYY-MM-DDTHH:mm[:ss]`); also parses the `value` attribute / property.
- **Added `value-separator`** — joins the dates in `text` (range default `/`, multiple default `,`).
  E.g. `value-format-mask="DD.MM.YYYY" value-separator=" - "` → `03.11.2026 - 10.11.2026`.
- Priority: `getValueFormatCallback` > `value-format-mask` / `value-separator` > `value-format`.

### Changed — leftover naming decisions, round 2 (2026-10-28)

- **BREAKING — `inputValue` property → `defaultValue`** (attribute stays `value`). Same meaning as a
  native input's `defaultValue`: the declared default, parsed on build and restored by `form.reset()`;
  the live value is the `value` property.

### Fixed

- **A range `value` (attribute / property) is lenient about the separator**: the two dates (each in
  the `date-format-mask` form or ISO) are found and whatever sits between them is ignored — `" - "`,
  `"/"`, en dash, `"to"`, `"bis"`, … (no digits, nothing around the pair). Before, only `" - "` and
  `"/"` parsed, so `2026-06-10 to 2026-06-14` (as the basic / logging demos used) warned and left the
  selection empty. Output unchanged: the input shows `" - "`, the form submits `start/end`.
- **`close-on-scroll` no longer closes the calendar right after it opens.** Focusing an input that
  sits partly out of view scrolls it into view — that window scroll arrived after the open and shut
  the popover at once. Scrolls caused by opening (until two animation frames after `open`) are now
  ignored; a later scroll still closes it.
- **`labels`: placeholder values are escaped, attribute labels are text.** `{count}` is escaped
  before interpolation (content labels themselves may still carry HTML); the message ✕'s
  `aria-label` now escapes `&` / `<` / `>` too, not just `"`. `''` stays a deliberate empty label,
  `undefined` falls back to English (documented). README's HTML Injection table now lists exactly
  which label keys are HTML and which are text.

### Changed — v2 API naming unification (**BREAKING**, no aliases)

One vocabulary across the KeenMate components (web-components-core naming pass, 2026-10-27).

- **BREAKING — `defer` / ready / destroy come from core `BlissElement`.** The component's own
  `deferRender` input, `ready()` method, `isReady` getter and `is-ready` attribute are gone.
  Use `defer` (attribute) / `el.shouldDefer`, `el.release()` (was `el.ready()`), the core `ready`
  event (+ `onReady`), the `ready` attribute and `:state(ready)` (were `is-ready`), `el.isReady`
  and `el.whenReady()`. New: `el.destroy()` (core) tears the picker down for good (engine, its
  DOM / listeners, the hidden form inputs); `el.isDestroyed`.
- **BREAKING — `disabled` property → `isDisabled`** (attribute stays `disabled`). An ancestor
  `<fieldset disabled>` now disables the picker too (core `isEffectivelyDisabled`).
- **BREAKING — the `readonly` property is removed** (duplicate of `isReadonly`; attribute stays
  `readonly`). Read the live lock state from `lockedAspects`.
- **BREAKING — boolean attributes use the short HTML form** (derived from the config key:
  `is<X>Shown` → `show-<x>`, `is<X>Enabled` → `enable-<x>`, `should<X>` → `<x>`):
  `is-summary-shown` → `show-summary`, `is-seconds-shown` → `show-seconds`,
  `is-today-button-shown` / `is-clear-button-shown` / `is-now-button-shown` →
  `show-today-button` / `show-clear-button` / `show-now-button`,
  `is-unified-navigation-enabled` → `enable-unified-navigation`,
  `is-unified-header-interactive` → `unified-header-interactive`,
  `should-highlight-disabled-in-range` → `highlight-disabled-in-range`,
  `should-close-on-select` / `should-close-on-outside-click` / `should-close-on-scroll` →
  `close-on-select` / `close-on-outside-click` / `close-on-scroll`. Config keys / properties are
  unchanged for these.
- **BREAKING — config keys with proper prefixes:** `enableTransitions` → `isTransitionEnabled`
  (attribute `enable-transitions` → `enable-transition`), `fullscreenAutofocus` →
  `shouldFullscreenAutofocus` (attribute stays `fullscreen-autofocus`), `fullscreenInput` →
  `isFullscreenInputShown` (attribute `fullscreen-input` → `show-fullscreen-input`).
- **BREAKING — `visibleMonthsCount` → `visibleMonthCount`** (attribute `visible-month-count`).
- **BREAKING — `formFieldName` → `name`** (property / config key; the attribute was already `name`).
- **BREAKING — the `select` event (and `onSelect`) is removed.** It fired at exactly the same
  moments as `change`, with the same detail object, in every commit mode (staged picks in
  `apply` / `manual` fire neither until committed). Listen to `change` / `onChange`. The detail type
  `SelectEventDetail` is now `ChangeEventDetail`; the engine option `onSelect` is `onChange`.
- **New `open` / `close` events** (+ `onOpen` / `onClose` twins; engine options `onOpen` / `onClose`):
  the calendar popover opened / closed (any reason). Detail: the context (`controller`, `element`,
  presentation flags). Inline mode never fires them.
- **BREAKING — `apply()` → `commit()`** (controller and engine; new on the element too): commits
  the staged selection. The Apply button label, the `apply` action id and `commit-mode="apply"`
  stay.
- **BREAKING — `showMessage(content, { type, autoHideMs })`** on the element (was positional
  `showMessage(content, type, autoHide)`; the controller already used the options form).
  `toggleMessage()` and `toggleLoader()` are removed — use `showMessage()` / `hideMessage()` and
  `showLoader()` / `hideLoader()`. The message's built-in ✕ uses the internal action
  `hide-message` (was `close-message`).
- **BREAKING — controller selection state is read-only properties named like the element's:**
  `controller.selectedDate`, `selectedDates`, `selectedRanges`, `selectedStartDate`,
  `selectedEndDate`, `selectedTime`, `selectedDatetime` replace `getSelectedDate()`,
  `getSelectedDates()`, `getSelectedRanges()`, `getSelectedDatetime()` and `getSelectedRange()`
  (use `selectedStartDate` / `selectedEndDate`).
- **BREAKING — UI strings are one `labels` object** (property, or JSON attribute
  `labels='{"today":"Heute"}'`; partial over English defaults, exported as `DEFAULT_LABELS`). It
  replaces `customStrings` and the built-in `de` / `fr` / `es` string tables — **no built-in
  translations any more**: `locale` now only picks the `Intl` month / weekday names (and `auto` uses
  the full browser language instead of falling back to `en` for languages without a table). Keys:
  `today`, `clear`, `apply`, `now`, `close`, `preview`, `day` / `days` / `night` / `nights` and
  `selectionCount` with a `{count}` placeholder (were bare words — `day: 'day'` is now
  `day: '{count} day'`), `time`, `am`, `pm`, `hours`, `minutes`, `seconds`, and `fullscreenTitle`
  (replaces the `fullscreen-title` attribute / `fullscreenTitle` option). The multiple-mode input
  text ("3 selection(s)"), the ✕ ARIA labels and the input clear button now come from `labels`
  too. Type `LocaleStrings` → `DateRangePickerLabels`; `SummaryContext.localeStrings` → `labels`.
  Changing `labels` at runtime re-renders in place (date mode) or rebuilds keeping the selection
  (time / datetime).
- **BREAKING — removed duplicate element methods:** `getInputValue()` / `setInputValue()` (use the
  `value` property) and the deprecated `setMonthNames()` (use `monthNames`).
- **`isReadonly` now reflects** to the `readonly` attribute (like `isDisabled` → `disabled`),
  so `el.isReadonly = false` on an authored `<web-daterangepicker readonly>` also removes the
  attribute (CSS `[readonly]` and the browser's constraint-validation bar follow the property).

### Changed — standalone colors follow the contract

Without `@keenmate/base-css-variables` on the page the picker used hand-picked fallbacks that
had drifted from the contract (a fixed `#2563eb` hover that ignored the accent, `#1a1a1a` dark
surface, per-mode copies in `dark-mode.css`). Inputs now fall back to the contract's defaults
and derived colors to the contract's **formula on the `--drp-*` token**, so a standalone
`--drp-accent-color` override brings its hover and on-accent text along.

- **Accent:** `--drp-accent-color` stays `#3b82f6` (the contract's default since
  base-css-variables 2.0.0-rc05); hover = accent 15% toward black / white (was `#2563eb`); `--drp-text-color-on-accent` black or white by APCA (was white); the
  focus halo is the accent at 5%.
- **Surfaces / text:** new `--drp-main-bg` (`#ffffff` / dark `#1e293b`, was `#1a1a1a`),
  `--drp-disabled-bg`, `--drp-shadow-color`; `--drp-text-primary` the contract's slate
  (`#334155` / `#f1f5f9`); `--drp-text-secondary`, `--drp-border-color`, hover / active
  (`--drp-primary-bg[-hover]`, now the contract's overlays), tooltip and the popup shadow
  (`0 8px 16px`) are the contract formulas. `--drp-dropdown-bg` reads `--base-dropdown-bg`
  then the main bg (the `--base-elevated-bg` middle tier is gone — with the contract loaded it
  was never reached).
- **The field outline is its own token:** new `--drp-input-border-color` (the contract's control
  outline, text mixed 45% / 35% into the bg) for `--drp-input-border`, instead of the
  `--drp-border` divider.
- **Disabled:** `--drp-opacity-disabled` reads `--base-disabled-opacity` (0.65; was a fixed
  0.6, also with the contract loaded); disabled days and the disabled input use the contract's
  disabled surface (were transparent / the hover fill).
- **`dark-mode.css`** only sets `color-scheme` per signal: every default is `light-dark()`, so
  the per-mode `--drp-*` copies (which had drifted) are gone.
- **`npm run check:contract`** (in `build`): `@keenmate/base-css-variables` ^2.0.0-rc05 as a
  devDependency; `base-contract-check src` fails on unknown `--base-*` reads and drifted
  fallbacks (10px rem base, inherited font and the forward `--base-icon-calendar` read are
  allowlisted in `contract-check.json`). New `e2e/contract-parity.spec.ts` compares every color
  token with and without the contract (light / dark, plus a custom accent). The dark-mode
  selected-day check measures APCA (|Lc| >= 45, the contract's rule for text on fills) instead
  of WCAG 2.

### Changed — BREAKING (API cleanup)

- **BREAKING** — commit vs. close are two separate axes (FINDINGS #22). `commit-mode` is commit
  only: `selection` writes every completed pick, `apply` stages until the Apply button, and
  `manual` now really **stages** too — a click no longer writes the input or fires `select` /
  `change`; nothing is committed until the app calls `apply()`, and `close()` / Escape / an
  outside click discard the staged pick. Closing has its own options: new
  **`should-close-on-select`** (default `true`; `selection` mode),
  new **`should-close-on-outside-click`** (default `true`, `false` in `manual` unless set; also
  covers the modal backdrop) and the existing `should-close-on-scroll`. Escape and `close()`
  always close. The booking.com flow (written immediately, stays open to adjust) is
  `commit-mode="selection" should-close-on-select="false"`. Migrating a `manual` picker that
  relied on clicks being written: use `should-close-on-select="false"` instead. The engine's
  `requiresApplyButton()` is now `stagesSelection()`.
- **BREAKING** — `display-format-mask` → **`placeholder-format-mask`** and
  `display-time-format-mask` → **`placeholder-time-format-mask`** (properties
  `placeholderFormatMask` / `placeholderTimeFormatMask`; the engine options
  `displayFormatMask` / `displayTimeFormatMask` are gone — they never did anything there). The
  names now say what they are: only the placeholder hint. The shown text is
  `date-format-mask` / `time-format-mask`, the submitted value `value-format` (ISO).
  The derived hint (no explicit `placeholder`) now covers every picker mode: date — the date
  hint (doubled in `range` mode, unchanged); `time` — `placeholder-time-format-mask`, else
  `time-format-mask` (it showed nothing); `datetime` — date hint + `' '` + time hint. It
  also follows a runtime `picker-mode` / `selection-mode` change (FINDINGS #19).
- **BREAKING** — `value` is no longer reflected: `el.value = x` / `setInputValue(x)` set the
  current selection (parsed — display or ISO form) and do NOT write the `value` attribute. The
  attribute is the default, like a native input's `defaultValue`: it is the initial selection
  (now parsed right away, not on the next open) and `form.reset()` restores the selection
  parsed from it (it used to clear the selection and only put the text back). An unparseable
  value (`value="hroch"`) warns via the logger and leaves the selection empty; the attribute is
  left as written. The submitted value is always the current selection (a string `value` that
  isn't a selection is no longer submitted verbatim).
- **BREAKING** — `show-debug-info` / `showDebugInfo` is removed (attribute, property and
  engine option). Turn logging up with core's switches instead: `el.enableLogging()` /
  `el.disableLogging()` (this element's instance loggers, core `BlissElement`),
  `window.components['web-daterangepicker'].logging.enableLogging()` /
  `.setLogLevel('warn')` (the `DRP:*` categories of every picker on the page), or
  `window.components.logging…` (every KeenMate component).

### Changed — BREAKING (interaction model, web-components-core rc15)

Callbacks, events and action buttons follow the shared KeenMate interaction model
(web-components-core `/actions`). No aliases — rename on upgrade.

**Events**

| Old | New |
|---|---|
| `date-select` event | `select` (`change` still fires right after, same detail) |
| `custom-action` event, `{ data, picker, controller }` | `action` event — fires for EVERY button (built-ins too) and every `data-action` trigger; detail `{ action, id, item, source, sourceEvent, triggerElement, dataset, controller, element, presentation… }` |
| — | `month-change` event (after any navigation): `{ monthIndex, year, month, visibleMonths }` |
| `ready` detail `undefined` | `{ controller, element }` |
| `el.onDateSelect = (e) => e.detail…` | `el.onSelect = (detail) => …` — every `on*` twin (`onSelect`, `onChange`, `onAction`, `onMonthChange`, `onReady`) now receives the **detail**, not the CustomEvent |
| events `composed: true` | `composed: false` (bubbling on the host; listeners on the element or its ancestors are unaffected) |

Every detail carries `controller` + `element` (non-enumerable — `JSON.stringify(detail)`
and LiveView `pushEvent` see only the data).

**Contexts** — `ctx.picker` (the raw engine) is gone; every callback context carries
`controller` (the public facade, also `el.controller`), `element` (the host) and the
presentation flags. `DayContext.element` (the day cell) → `cellElement`.
`SummaryContext.rangeDisabledHandling` → `disabledDatesHandling` (now matches the runtime).

**Action buttons** — `ActionButton` → core `ActionItem` (`DateRangePickerActionItem`):

| Old | New |
|---|---|
| `{ action: 'custom', text, onClick }` | `{ id: 'my-id', text, onClick }` (`action` only for built-ins: `today` / `now` / `clear` / `apply`; string shorthand `'today'`) |
| `isVisibleCallback` / `isDisabledCallback` | `getIsVisibleCallback` / `getIsDisabledCallback` |
| `onClick(ctx)` — custom buttons only, ran AFTER `custom-action` | `onClick(detail)` for every button; order: `beforeActionCallback` → `onClick` → built-in → `action` event — **the event is a notification after the fact** (core #15): a listener sees the state the built-in left (after `today` the date is selected). To prevent a built-in, return `false` from `beforeActionCallback`. |
| — | `icon`, `isDanger`, `isToggled` (+ `getIsToggledCallback`, renders `aria-pressed`), `getIconCallback` |
| — | `beforeActionCallback(detail)` — `false` cancels the click entirely (async OK; the button is busy meanwhile) |
| `<button data-action="custom" data-x="…">` in `showMessage` HTML → `detail.data` | `data-action="custom" data-id="…"` → `action` event with `source: 'message'`, other `data-*` in `detail.dataset` |

Internal controls (nav arrows, month/year toggles, message ✕) moved to `data-drp-action`, so
consumer markup can't trigger them.

**Callbacks**

| Old | New |
|---|---|
| `beforeDateSelectCallback` → `{ action: 'accept' \| 'adjust' \| 'restore' \| 'clear', adjusted*, message, showInvalidRange }` | `beforeSelectCallback(ctx)` → nothing (accept), `false` (reject), a `Date` / `DateRange` (adjust), `DateRange[]` (N ranges), `null` (clear). Messages via `ctx.controller.showMessage(text, { type })`; `ctx.markRangeInvalid()` replaces `showInvalidRange` |
| `beforeMonthChangedCallback` → `{ action: 'accept' \| 'block', metadata, monthHeaders, message }` | `beforeMonthChangeCallback(ctx)` → `false` blocks; data loading moved to **`getMonthDataCallback(ctx)`** → `{ metadata?, monthHeaders? }` (initial open + every navigation) |
| `badgeTooltipCallback` / `dayTooltipCallback` | `getBadgeTooltipCallback` / `getDayTooltipCallback` |
| `formatSummaryCallback` | `renderSummaryCallback` |
| `customStylesCallback()` | `getCustomStylesCallback(ctx)` |
| `getValueFormatCallback(selection)` | `getValueFormatCallback(ctx)` — same fields + context |
| `controller.showMessage(content, type, autoHide)` | `controller.showMessage(content, { type, autoHideMs })`; controller gains `selectNow`, `showLoader`, `hideLoader` |

**Removed:** `el.picker` (use `el.controller`); types `ActionButton`, `ActionButtonContext`,
`CustomActionEventDetail`, `SelectionContext` (→ `BeforeSelectContext`), `DatePickerEventDetail`
(→ `SelectEventDetail`), `AsyncValidationResult`. The engine class `DateRangePicker` is
exported as `DateRangePickerEngine` (advanced standalone use only).

### Added

- `icon` on action buttons renders as a glyph (`.drp__button-icon`, plain text) before the
  label; `isDanger` / `isToggled` get default styling (`drp__button--danger` /
  `drp__button--toggled`, the latter with `aria-pressed="true"`).
- `controller.reloadMonthData()` — re-run `getMonthDataCallback` for the visible months.
  Setting `getMonthDataCallback` after the first paint now loads the visible months
  immediately (it used to wait for the first navigation).

### Fixed

- Several custom action buttons no longer all show the first one's tooltip.
- `onClick` on a built-in button (`today` / `now` / `clear` / `apply`) is no longer ignored.
- Action button text is set as plain text (it was injected as HTML).
- `commit-mode="apply"` (range-apply, multiple, and every time / datetime picker): Apply
  now fires `select` + `change` and refreshes the submitted form value — it used to commit
  the input silently.
- A runtime change to a structural input (`hour-cycle`, `is-seconds-shown`,
  `visible-months-count`, …) keeps the committed selection — it used to reset the selection
  while the input kept showing the old text.
- A DOM move (re-parent / reorder) keeps the picker intact — selection, staged picks, open
  state and displayed months survive. Disconnect now only pauses the document-level
  listeners, overlay-group registration and positioning loop (resumed on reconnect)
  instead of destroying the picker. The document `keydown` listener no longer leaks on
  every rebuild.
- Logging follows core's defaults: the `DRP:*` loggers start at `warn` (they were forced
  silent), so warnings — incl. core's invalid-attribute warnings — are visible.
  `show-debug-info` only turns debug **on**; without it a picker no longer calls
  `disableLogging()` (which overrode `window.components.logging` and silenced every
  warning), and removing it goes back to `warn`. The remaining direct `console.*`
  diagnostics go through the loggers; the stray `[wheel]` debug `console.log`s are gone.
- `form.reset()` restores the declared `value` attribute (it cleared to empty).
- `el.value` / `getInputValue()` right after `setAttribute('value', …)` return the new value
  (they read before the coalesced write landed).
- The selection setters (`selectedDate`, `selectedRanges`, `selectedDates`, `selectedTime`,
  `selectedDatetime`) and `el.clearSelection()` keep the submitted form value in sync.
- `setRollingItemAlignment()` survives a rebuild (it was written on the rebuilt calendar node).
- A runtime `time-display` change renders the new time UI (the old rolls stayed on screen),
  and a runtime `time-format-mask` change re-formats the input and re-derives the hour cycle /
  seconds — both rebuild with the committed time preserved.
- Multiple mode: assigning `selectedDates` / `selectedRanges` writes the `N selection(s)` input
  text, so the next open no longer wipes the assigned selection.
- Modal presentation blurs the input on open inside the web component (the soft keyboard stayed
  up over the modal), and hands focus back on close when the input had it before opening.
- Keyboard navigation (Ctrl+Home / Ctrl+End, Ctrl+arrows, PageUp / PageDown, `t`) no longer
  leaves a second, stale focused day after quick key presses.
- Right-to-left (FINDINGS #28): in a `dir="rtl"` context the nav chevrons point outward
  (`:host(:dir(rtl))` swaps the `--drp-nav-icon-rotate-prev` / `-next` rotations) and
  ArrowLeft / ArrowRight (also with Ctrl / Cmd) follow the visual direction (WAI-ARIA) — read
  live from core's `isRtl`; a runtime `dir` change on the element re-renders via core's
  `directionChanged()`.
- `rolling-year-range` understands the relative form its description promised: `-5:+5` (signed
  sides count from TODAY's year, not the shown one) and mixed `2020:+2`, next to `2022-2026` /
  `2024`. A malformed value (it used to produce an empty year list) warns and keeps the
  previous value (FINDINGS #27).
- `selectedRanges` in range mode always returns the selection: a plain click range reads
  `[{ start, end }]` (it read `[]`), independent ranges and `disabled-dates-handling="split"`
  pieces read all of them. Getter and setter agree; `selectedStartDate` / `selectedEndDate`
  stay the outer envelope. `controller.getSelectedRanges()` follows, and the submitted value
  of a `split` range is its pieces after a rebuild / programmatic change too.
- A `selection-mode` / `picker-mode` flip no longer leaves the old text in the input: what the
  new mode can represent is carried over and reformatted (single date → multiple, range →
  multiple, the date part between `date` / `datetime`, the time part between `datetime` /
  `time`, …); anything else clears the selection **and** the input.

### Added

- **Build-time variable-manifest validator + gate (parity with web-multiselect v2.0.1).**
  A new `scripts/check-variable-manifest.mjs` validates `component-variables.manifest.json`
  against the actual CSS: every `--base-*` consumed in `src/css` must be documented (and
  vice-versa, no dead entries), and every declared `--drp-*` must be listed (minus a tight
  `INTERNAL_DRP` allow-list of JS-computed vars). Wired as `npm run check:vars` /
  `check:vars:strict`, with `check:vars:strict` now gating `npm run build` so the manifest
  (source of truth for the IDE-autocomplete outputs and theme-designer) can no longer
  silently drift. The initial reconciliation removed 5 stale `--drp-loading-*` entries
  (renamed to `--drp-loader-*`) and documented 44 previously-undocumented tokens.
- **`custom-styles` attribute — declarative raw-CSS injection (parity with web-multiselect
  v2.2.0-rc02).** The no-JS twin of `customStylesCallback`: a full stylesheet dropped
  verbatim into the same replaceable shadow-root style slot. `customStylesCallback` wins
  when both are set.
- **Dev-mode custom-styles variable linting.** In dev builds, CSS injected via
  `custom-styles` / `customStylesCallback` is linted (through core's `extractConsumedCssVars`
  + `lintCssVars`) for `--drp-*` names the component never reads — a typo like
  `--drp-day-background` warns once with a "did you mean" suggestion. Stripped from
  production builds (`import.meta.env.DEV` gated).
- **`defer` render gate + `ready()` / `ready` event (parity with web-multiselect v2.1.0).**
  With the `defer` attribute present on upgrade, the component holds its initial render so
  `value`, callbacks, and listeners can all be wired first, then builds ONCE on release via
  `el.ready()` (or by removing the attribute) — killing the upgrade-then-restyle flash. The
  gate is latched; the `ready` event fires on first build; `el.isReady` and the reflected
  `is-ready` attribute expose the state. A `:host([defer]:not([is-ready]))` rule reserves
  ~input height while deferred (mirroring the existing pre-upgrade `:not(:defined)` FOUC
  rule), so releasing the gate doesn't shift layout in the input-anchored floating/modal
  modes.
- **Typed `DateRangePickerController` facade on callback contexts (parity with
  web-multiselect v2.2.0).** Action-button callback contexts now carry a `controller` — a
  curated, stable imperative surface (read the selection: `getSelectedDate/Range/Ranges/
  Dates/Datetime`, `isOpen`; drive it: `selectToday`/`clearSelection`/`apply`/`open`/`close`/
  `toggle`/`setPresentation`/`prevMonth`/`nextMonth`/`lock`/`unlock`/`showMessage`/
  `showSummary`…) so callback authors don't reach into the raw instance. The `picker`
  escape hatch remains. Exported as `DateRangePickerController`; also available via
  `picker.getController()`.

### Changed

- **Internal: follows the web-components-core naming review** (rc15). Core option and hook
  renames, no consumer-facing change: `shouldUseFixedContainingBlock`, `shouldAutoUpdate`,
  `createPresentationContext`, `OverlayHandle.destroy()`, the `sizeChanged()` hook (was
  `resized()`), `shouldReflect` on input rows. Core dependency points at the local checkout
  until rc15 is published.

- **Dark / light from the page works in Firefox and Safari.** `dark-mode.css` no longer uses
  `:host-context()` (Firefox doesn't support it, Safari only partly). It reads the
  `data-context-theme` attribute that `@keenmate/web-components-core` 1.0.0-rc13 sets on the host:
  the page's theme (`data-theme`, `data-bs-theme`, `.dark` / `.light` on `<html>` or `<body>`) is
  detected once and shared by every Keenmate component. Each block now also sets `color-scheme`,
  so the `light-dark()` colours the blocks don't re-declare (messages, range tints) follow a
  class-only signal too. A per-instance `data-theme` now wins over the page in both directions
  (before, a page set to light beat a picker set to dark). **Behaviour change:** a signal on a
  wrapper element is read only with `theme-source="closest"` (or a selector) on the picker;
  `setThemeMode()` from the core forces every component. Core dependency `^1.0.0-rc13`. New
  `e2e/theme-signals.spec.ts`; Playwright `firefox` / `webkit` projects (`npm run test:e2e:all`).

- **Input focus halo follows the theme**: `--drp-input-focus-shadow-color` reads
  `--base-input-shadow-color-focus` (base-css-variables 2.0.0-rc02), falling back to the old
  `rgba(59, 130, 246, 0.1)`, so the halo matches pure-admin's focused inputs.
- **Reads `--base-primary-*` (was `--base-accent-*`)**, following `@keenmate/base-css-variables`
  2.0.0, which drops the `accent` names: `--base-primary-color[-hover|-active]`,
  `--base-primary-bg-subtle[-hover]` (was `-color-light[-hover]`) and `--base-on-primary-text-color`
  (was `--base-text-color-on-accent`). The component's own `--*-accent-*` tokens keep their names.
  Docs, examples and manifest updated.
- **Tooltip background no longer falls back through `--base-inverse-bg`** (removed in
  `@keenmate/base-css-variables` 2.0.0): it reads `--base-tooltip-bg` directly, then the
  component's own default. No visual change — `--base-tooltip-bg` is always defined by the contract.
- **Reads the 2.0.0 type-stating names:** `--base-outline-width` / `--base-focused-outline` /
  `--base-highlighted-outline` (were `-ring`), `--base-*-text-color` (was `-text`),
  `--base-on-<role>-text-color` (was `--base-text-on-<role>`), `--base-input-text-color` (was
  `--base-input-color`), `--base-input-icon-color` / `-icon-bg-hover` (were `--base-input-clear-*`),
  `--base-tooltip-text-color` (the `--base-tooltip-color` duplicate is gone) — whichever of these
  the component uses.
- **BREAKING: `onSelect` now takes a single `SelectEventDetail` argument** (parity with
  web-multiselect v2.2.0; the raw-positional form is dropped for the 2.0 major). The
  core-class `onSelect` notification receives exactly the standardized `SelectEventDetail`
  — the same payload (formatted value plus the enabled/disabled/split breakdown per
  `disabledDatesHandling`) the web component's `date-select`/`change` CustomEvents carry,
  built centrally by `picker.buildSelectDetail()`. The raw selection is reachable from the
  detail: `detail.date` (single), `detail.dateRange` (range), `detail.dates` (multiple /
  individual), `detail.dateRanges` (split / multi-range).
  - **Migration:** `onSelect: (date) => …` → `onSelect: (detail) => …` reading
    `detail.date`; `onSelect: (range) => range.start` → `onSelect: (detail) => detail.dateRange.start`.
  - Internally this also collapsed the web component's duplicated detail-building switch —
    the bridge now re-emits the core's canonical detail verbatim (only overriding
    `formattedValue` with the input's live display text, except for the joined multi-piece
    forms), so the `onSelect` payload and the DOM event detail can no longer drift.

- **Aligned the callback/event context shapes so the same thing is named the same
  everywhere (parity with web-multiselect's `ActionContext`).** Every app-facing
  context now extends `PresentationContext` and carries the typed `controller`
  facade, not just the action-button context:
  - `SelectionContext` (`beforeDateSelectCallback`) and `MonthChangeContext`
    (`beforeMonthChangedCallback`) gained `controller: DateRangePickerController`
    and the `PresentationContext` fields — so these hooks can read the selection /
    drive the picker through the blessed facade and branch on presentation
    (floating / modal / fullscreen), like the render callbacks already could.
  - `ActionButtonContext` now also extends `PresentationContext`.
  - The DOM `custom-action` event's `detail` gained `controller`, so a handler
    wired via `onCustomAction` has the same surface as one wired via
    `ActionButton.onClick` (previously it got only `data` + `picker`).
  All additive — no existing handler breaks. Also fixed three stale
  `beforeDateSelectCallback` JSDoc examples that still used the pre-context
  positional `(date)` / `(range)` signature (now `(ctx)` reading `ctx.date` /
  `ctx.range`).

- **Environment signal re-exported for device-adaptive configuration.**
  `getEnvironment`, `observeEnvironment`, `observeViewport`, `classifyDevice`,
  `configureBreakpoints`, and `TABLET_MIN_SHORT_SIDE` (plus the `EnvironmentSnapshot`
  / `DeviceClass` / `Orientation` / `PointerType` / `OS` / `BreakpointMap` types) are
  now re-exported from `@keenmate/web-daterangepicker`, tunneled from
  `@keenmate/web-components-core`. Consumers get the *same* "what device am I on"
  signal the picker's own presentation ladder reacts to, from one import surface and
  with no direct core dependency — e.g. a rich `actionButtons` set on desktop and a
  subset on phones, keyed off `classifyDevice(env)` (capability-first, so a landscape
  phone still reads `mobile`). See the new **AB16** demo in the action-buttons page.
  Mirrors web-multiselect's export surface.
- **Container-responsive compaction — `compact-below` (via core rc09 `resized`
  hook).** A new opt-in attribute `compact-below="<px>"` (property `compactBelow`)
  collapses the calendar to a single month and hides the Today/Clear buttons when the
  element's **own border box** drops below the threshold. Unlike the modal width tiers
  (which key off the viewport) and CSS `@container` queries (presentational only), this
  reacts to the element's box via `@keenmate/web-components-core`'s shared per-page
  `ResizeObserver` — so an **inline** picker in a narrow sidebar/column compacts even
  on a wide monitor. The month-column count is a structural engine option, so a
  threshold cross rebuilds the picker; the committed selection is snapshotted and
  restored so a resize never drops the user's dates. Unset or `0` disables it — no
  existing picker changes layout without opting in. Bumps the core dependency to
  `@keenmate/web-components-core@^1.0.0-rc09`. See the Responsive Behavior demo (§7).

- **Presentation-aware render callbacks (via core rc08 `presentationContext`).** Every
  render-facing callback context — `DayContext` (`renderDayCallback`,
  `renderDayContentCallback`, `getDateMetadataCallback`, `dayTooltipCallback`,
  `badgeTooltipCallback`), `SummaryContext` (`formatSummaryCallback`),
  `MonthHeaderContext` (`getMonthHeaderCallback`), and `UnifiedHeaderContext`
  (`getUnifiedHeaderCallback`) — now carries `presentation` (`'floating' | 'modal' |
  'fullscreen'`), `isFullscreen`, and `isModal`. A single callback can render richer
  content in the desktop popover and a leaner variant in the phone full-screen sheet
  without the host page reaching for `matchMedia`, e.g.
  `renderDayCallback: ({ isFullscreen }) => …`. The flags reflect the open chrome and
  update when the device presentation flips. Mirrors web-multiselect's
  render-context model. `PresentationContext` is re-exported for typing.

### Changed

- **BREAKING — renamed the imperative `show()`/`hide()` methods to
  `open()`/`close()`.** On both the `<web-daterangepicker>` element and the
  `DateRangePicker` class, `show()` is now `open()` and `hide()` is now `close()`
  (`toggle()` and the `isOpen` property are unchanged). This aligns the calendar
  open/close API with the vocabulary used across the KM components (e.g.
  web-multiselect). Migration: replace `picker.show()` → `picker.open()` and
  `picker.hide()` → `picker.close()`. No aliases are kept.

- **BREAKING — merged `auto-close` + `is-apply-button-shown` into a single
  `commit-mode`.** The old two attributes were an orthogonal pair that could be set to
  contradictory or redundant combinations (e.g. a range picker that closed on selection
  yet still rendered an Apply button). They are replaced by one attribute
  `commit-mode` (property `commitMode`) with three values:
  - `selection` — commit and close as soon as a selection completes (no Apply button).
    Default for date mode.
  - `apply` — render an Apply button; the selection is staged until it's clicked, which
    commits and closes. Default for time/datetime and for `multiple` selection mode.
  - `manual` — never auto-commit/auto-close and render no built-in Apply button; the app
    drives commit/close via custom action buttons (`ActionButton.onClick`). Replaces the
    old `auto-close="never"`.

  Migration: `auto-close="never"` → `commit-mode="manual"`; `auto-close="selection"` →
  `commit-mode="selection"`; `auto-close="apply"` → `commit-mode="apply"`;
  `is-apply-button-shown="true"` → `commit-mode="apply"`; `is-apply-button-shown="false"`
  → drop it (the `selection`/`manual` modes have no Apply button). No deprecated aliases
  are kept — both old attributes/properties are removed.
- **Bumped `@keenmate/web-components-core` to `^1.0.0-rc08`** (adds
  `presentationContext` / `PresentationContext`).
- **Border default raised for contrast** — `--drp-border-color` now defaults to
  `light-dark(#cbd5e1, #52525b)` (was `light-dark(#e5e7eb, #3a3a3a)`, near-invisible on
  both schemes). Matches web-multiselect's rc07 contrast fix.
- **All icons are now font-independent CSS masks from one icon set (Lucide), wired to
  the shared `--base-icon-*` contract.** The prev/next month arrows (`‹` / `›`), the
  full-screen close (`×`), and the input's calendar affordance (the `📅` emoji) were
  rendered as characters, so their shape, weight, and — for the emoji — color changed
  with the page font / OS. Each is now a `background-color: currentColor` pseudo-element
  masked by a `--drp-icon-*` SVG, pixel-identical everywhere and tinting with the
  element's `color`. Each glyph token now **chains to `--base-icon-*`** with the Lucide
  SVG as fallback (`--drp-icon-close: var(--base-icon-close, …)`, etc.), so setting a
  base icon at `:root` re-skins the picker *and* the rest of the KeenMate component
  family at once, while a standalone picker still renders the Lucide default. Token
  sub-names now mirror the base contract 1:1: `--drp-icon-close`, `--drp-icon-clear`
  (was `--drp-icon-input-clear`), `--drp-icon-chevron`, `--drp-icon-calendar`
  (forward-references `--base-icon-calendar`, which the base layer doesn't define yet).
  The prev/next nav now shares **one directional chevron** rotated per direction
  (`--drp-nav-icon-rotate-prev`/`-next`, default `180deg`/`0deg`) instead of separate
  `chevron-left`/`chevron-right` glyphs — one chevron to skin, matching the
  web-multiselect toggle/pager handling. Plus `--drp-nav-icon-size`.
- **`--drp-rem` now chains to `--base-rem`** (`var(--base-rem, 10px)`), so a family-wide
  scale set once at `:root` reaches the picker too; the `10px` fallback keeps standalone
  output byte-identical. Aligns with web-multiselect's `--ms-rem` and web-treeview's
  `--wtv-rem`.
- **Two more tokens wired to the shared `--base-*` contract for dark-mode fidelity.**
  `--drp-shadow-xl` (the picker popup elevation) now prefers `--base-dropdown-box-shadow`,
  a `light-dark()`-aware shadow that deepens on dark themes, with the flat two-layer
  shadow kept as the standalone fallback; and `--drp-easing-snappy` now flows from
  `--base-ease-standard` (an exact curve match). Durations stay local — the `150ms`
  scale doesn't map cleanly onto `--base-duration-*`. Mirrors web-multiselect's rc12
  base-token pass. Also manifests the pre-existing `--drp-input-clear-*` base chains.

### Fixed

- **Example pages — removed rogue (undefined) CSS classes so every page draws from the
  shared design system.** `examples-basic.html`'s 📅 calendar-toggle buttons used an
  undefined `.calendar-btn` (rendered as a plain browser-default button) — now the shared
  `.btn-outline`. `examples-data-api.html` carried dead structural leftovers from the old
  `api-methods` page: `.card-header` / `.card-content` (unclassed wrapper divs now),
  `.card-title` (→ plain `<h2>`, already styled by `.card h2`), `.card-description`
  (→ shared `.description`), and an orphan `<ul class="features">` (→ plain `<ul>`).
  Purely markup class renames — no visual change to the design-system pattern, no JS
  touched. The remaining page-local `<style>` blocks are all genuinely page-specific
  (theme `--drp-*` overrides, shadow-DOM-injected day-cell styles, log-token colors).
- **Full-screen calendar now actually scales up for touch (was rendering at the base
  desktop scale).** The sheet set `--drp-rem: var(--drp-fullscreen-rem)` on itself, but
  the size tokens (`--drp-nav-size`, `--drp-spacing-*`, `--drp-font-size-*`, …) are
  declared on `:host` and resolve `var(--drp-rem)` there — so a rem override on the
  sheet (a shadow descendant) inherited already-resolved base-scale values and did
  nothing. Result: cramped padding and small text in full-screen, plus a close (✕)
  that looked oversized because it alone used `--drp-fullscreen-rem` directly. The rem
  override now lives on the host (`:host([data-drp-fullscreen])`, toggled in
  enter/exitFullscreen), so the **whole** calendar scales together (~1.2×) as intended.
- **Full-screen scaling now also works for the standalone `DateRangePicker` class
  (light DOM), not just the `<web-daterangepicker>` element.** The scale-up toggled
  `data-drp-fullscreen` via `getRootNode().host` — which is `undefined` outside a shadow
  root, so for a class instance attached to a plain `<input>` the attribute was never set
  and the sheet stayed at base (10px) scale while the full-screen chrome (✕, content
  gutters) used `--drp-fullscreen-rem` (12px). That scale *mismatch* left the ✕ misplaced
  and the month-nav row not lining up with the day-grid gutters. `enterFullscreen` now
  falls back to `document.documentElement` (where the `--drp-*` tokens live via the
  `:host, :root` declaration), and `fullscreen.css` matches both owners with
  `:host([data-drp-fullscreen]), :root[data-drp-fullscreen]`, so content and chrome scale
  together in both DOM modes.
- **Full-screen close (✕) is vertically centred on the month-nav row again.** With the
  merged (no-title) header, the ✕ floats into the nav row; its downward nudge was tuned
  to the old (unscaled) layout and left it ~12px too low once scaling was fixed. It now
  centres via a rem-relative offset that also respects a themed `--drp-fullscreen-close-size`.
- **`Home` / `End` now move the text caret in a typed input before navigating the
  calendar.** Previously plain `Home`/`End` while the calendar was open always jumped
  the month view to the first/last day, stealing the keystroke from the input — most
  visible with `fullscreen-input`, where the header field is meant for typing a date.
  They now move the caret first and only navigate the calendar once the caret sits at
  the boundary (empty field still navigates immediately; `Ctrl`/`Cmd`+`Home`/`End`
  stays the year-jump). Mirrors web-multiselect's caret-aware fix.
- **Full-screen calendar clipped under the landscape system bars / display cutout.**
  The full-screen sheet is `width: 100vw` (the full *physical* width) with no
  safe-area handling, so on a landscape phone its header, day grid, and summary could
  run **under the side navigation bar and camera cutout**. The sheet now sets
  `box-sizing: border-box` and insets its content box by
  `env(safe-area-inset-{top,right,bottom,left})` — background stays edge-to-edge while
  the flex column is pulled into the visible region. `env()` is `0` unless the page
  sets `<meta name="viewport" content="… viewport-fit=cover">` (the mobile
  examples/tests now do), so it's a no-op on non-cutout pages. Aligns with
  BlissFramework `responsive-overlay.md` constraint #4 / anti-pattern #7.

### Added

- **Device-adaptive presentation — `mobile-presentation` (SPEC §12.9).** A
  `floating` picker now adapts to the device via core's `resolvePresentation` /
  `classifyDevice` (capability-based and orientation-robust — it uses the
  *shorter* viewport side, so a landscape phone still reads as a phone):
  - **phone** (touch-primary, shorter side < 600px) → **full-screen** overlay,
  - **tablet** (touch-primary, shorter side ≥ 600px) → **modal** centered dialog,
  - **desktop** (fine pointer, any width) → **floating** popover.

  The new `mobile-presentation` attribute (`auto` | `floating` | `modal` |
  `fullscreen`, default `auto`) selects or forces this; a forced value applies on
  any device (handy for previewing the phone overlay on a desktop). Only a
  `floating`-configured picker adapts — `inline` and an explicit `positioning-mode`
  of `modal` are left as authored.
- **Phone full-screen overlay.** An edge-to-edge sheet (`position: fixed;
  100vw/100dvh`) with a close (✕) header, page-scroll lock (core `lockBodyScroll`),
  soft-keyboard tracking so the calendar sits above the keyboard (core
  `observeKeyboardInset`), and a **Back-gesture trap** shared with modal (a history
  entry so the phone Back gesture / browser Back button dismisses the sheet instead
  of navigating away — see Fixed). The whole calendar
  scales up for touch via `--drp-fullscreen-rem`. New `fullscreen-title` (optional
  header heading) and `fullscreen-autofocus` (keyboard-off by default; opt in to
  focus the input on open) attributes; theming via `--drp-fullscreen-*` tokens.
- **Full-screen: typeable header input — `fullscreen-input`.** In the full-screen
  sheet the trigger field sits *behind* the fixed overlay, so there's nothing to
  type into. `fullscreen-input` relocates the live input node into the sheet header
  (same node → the mask and form value carry over) where it's visible above the
  calendar, and gives it `inputmode="numeric"` so phones show a digits-only keypad —
  the input mask supplies the separators, so no `/` or `.` key is needed. It takes
  over the header row (shown instead of `fullscreen-title`) and pairs with
  `fullscreen-autofocus` for a type-first flow; the input is restored to its original
  DOM spot and attributes on close. Sizing via `--drp-fullscreen-input-font-size`.
- **`setPresentation('floating' | 'modal' | 'fullscreen')`** on the core picker —
  swaps the runtime presentation **in place** (no rebuild, selection preserved),
  so an orientation flip / resize re-resolves live.
- **Themeable full-screen close (✕) chip** (matches web-multiselect): the bare round
  glyph can become a bordered, command-palette-style button via
  `--drp-fullscreen-close-bg`, `--drp-fullscreen-close-border`, and
  `--drp-fullscreen-close-border-radius` (defaults `transparent` / `none` / `50%` keep
  the current look). `box-sizing: border-box` keeps a border from growing the chip.

### Changed

- **Bumped `@keenmate/web-components-core` to `^1.0.0-rc07`** (from `rc02`).
- **Presentation now switches in place instead of rebuilding.** The environment
  hook drives `setPresentation()` on the live picker rather than flipping the
  `positioning-mode` attribute (which rebuilt the picker and lost live selection).
  Replaces the interim `mobile-modal-breakpoint` / `mobile-modal-min-height`
  attributes and the environment→`modal` attribute-flip (both unreleased).
- **Calendar popover gains a `maxWidth` cap** (core `anchor({ maxWidth })`, rc03):
  a wide multi-month calendar near the viewport edge caps its `max-width` and
  wraps internally instead of overflowing horizontally off-screen.

### Fixed

- **Full-screen ✕ corner is now tappable (matches web-multiselect).** The close
  button was a small centered chip with dead padding around it, so taps in the
  top-trailing corner — the natural place to reach — did nothing. A bounded
  transparent `::after` now extends its tap target up past the button and out to the
  sheet's trailing edge (reclaiming the header padding), so the corner dismisses the
  sheet — without covering the month-nav `›` or the first day row. A small negative
  margin (`--drp-fullscreen-close-edge-nudge`) also slides the glyph toward the edge.
  The visible chip size is unchanged.
- **Full-screen: the ✕ no longer wastes an empty row.** With no `fullscreen-title`,
  the close button used to sit alone in its own header row. It now merges into the
  month-navigation row — `‹ August 2026 › ✕` — floated top-trailing with the month
  header reserving space so the › nav clears it (raised above the sticky header /
  rolling selector so it stays clickable). When a `fullscreen-title` is set, the
  header keeps its own full-width row (title + ✕).
- **The Back gesture now dismisses a modal too, not just full-screen.** Only the
  full-screen sheet trapped the phone Back gesture / browser Back button; an open
  `modal` let Back navigate away (history −1). Modal now pushes the same same-URL
  history entry on open and consumes it on close, so Back closes the sheet and stays
  on the page (closing via ✕ / backdrop / Escape / selection leaves history clean).
- **Range drag-to-adjust now works with touch.** The drag handlers were mouse-only
  (`mousedown`/`mousemove`/`mouseup`), so a range couldn't be adjusted with a finger.
  They're converted to Pointer Events (mouse + touch + pen). On touch, dragging an
  existing range endpoint (which carries `touch-action: none`) adjusts the range,
  while swiping any other day still scrolls the month list and tap-tap still creates
  ranges. A drag takes explicit pointer capture on the calendar so the move stream
  survives the endpoint cell's class churn. Also fixed a latent flaky hit-test: a
  shadow `<slot>` can paint above the day cells, so drag detection now scans the full
  `elementsFromPoint` stack instead of only the topmost element (this intermittently
  broke mouse drags too).
- **Single-month modal no longer stretches to the multi-month width.** A modal with
  one visible month was pinned to the wide per-tier width (e.g. 900px), blowing the
  day cells up huge; it now sizes to a natural single-month width
  (`--drp-modal-width-single`, 360px) via a `:has()` override, with multi-month
  modals unchanged.
- **Tapping the input no longer instantly re-closes a modal / full-screen sheet.**
  On touch, tapping the input opens the sheet on `pointerdown`; the tap's
  synthesized `click` then landed inside the freshly-shown overlay — on a day cell
  (→ select → single-mode auto-close) or the backdrop (→ dismiss) — so it opened and
  closed in one gesture. A one-shot capture-phase guard now swallows exactly that
  trailing "ghost" click when the open was pointer-triggered, and the modal backdrop
  dismisses on a press that *starts* on the scrim rather than any bubbled click. A
  genuine later tap is unaffected.
- **`destroy()` no longer leaks input listeners or the floating anchor across a
  rebuild.** The input element is reused when a `positioning-mode` change rebuilds
  the picker, but `destroy()` never removed the input's `focus`/`pointerdown`/
  `click`/mask listeners nor tore down the floating `autoUpdate` anchor. The result
  was a *zombie* floating picker: after a rebuild the next tap on the input
  reopened the destroyed floating picker and emitted a spurious "Calendar rendered
  … away from where the library positioned it" drift warning (measuring its
  detached, zero-rect calendar). All input listeners now register with an
  `AbortController` signal that `destroy()` aborts, and `destroy()` runs the full
  presentation teardown (`cleanupPositioning()` plus modal/full-screen exit) so an
  open sheet can't leak its anchor, scroll-lock, or Back-trap.

### Removed

- The temporary `[drp modal-debug]` `console.warn` sizing report from modal
  `show()` (the width-collapse diagnostic it was added for is resolved).

## [2.0.0-rc06] - 2026-08-04 [PUBLISHED]

### Added

- **Form association.** `<web-daterangepicker>` now participates in forms and,
  via core's `BlissElement`, exposes `el.form` / `event.target.form` — the hook
  host frameworks that route form changes by reading `target.form` (e.g. Phoenix
  LiveView's `phx-change` delegation) depend on. Requires
  `@keenmate/web-components-core` with the `el.form` getter.
- **Submission via a light-DOM hidden `<input>`** (web-multiselect's model).
  When `name` is set, the control renders a hidden `<input>` inside the `<form>`
  carrying its selection, and clears with `form.reset()` (`formResetCallback`).
  This works uniformly across `inline` / `floating` / `modal` — including inline
  pickers, which have no visible input and previously submitted nothing.
- **Stable, mask-independent ISO submission value.** The submitted value is
  ISO-8601, not the display-formatted string, so `display-format-mask` /
  `date-format-mask` never leak into form data (a single date → `2026-06-15`; a
  range → `2026-06-15/2026-06-20`).
- **`value-format` attribute** (`iso` | `json` | `array`, default `iso`) and the
  **`getValueFormatCallback`** property choose the serialization, mirroring
  web-multiselect: `json` emits `JSON.stringify` of the selection; `array` emits
  multiple `name[]` inputs (a range flattens to `start`, `end`); the callback
  receives the normalized ISO selection snapshot and returns the field value.
- The submitted value reflects the **real** selection under
  `disabled-dates-handling`, not the drawn envelope: `"split"` submits each
  sub-range, `"individual"` / `"block"` submit the enabled days — so disabled days
  in a range's gap are never submitted. Covered by `e2e/form-association.spec.ts`.

### Changed

- **Inline mode now renders a hidden `<input>`** so the picker can format its
  selection into it (populating `date-select`'s `formattedValue` and enabling
  programmatic `value` / `getInputValue()` for inline). Its e2e assertion changed
  from "inline renders no input" to "no *visible* input + one hidden field".
- **Form submission no longer uses `ElementInternals.setFormValue`.** The host
  is still form-associated (for `el.form` + `form.reset()` delegation) but never
  sets a form value itself, so it adds no second entry under `name`; the light-DOM
  hidden input is the single submitted entry.

## [2.0.0-rc05] - 2026-08-02 [PUBLISHED]

### Changed — migrated onto `@keenmate/web-components-core` (`BlissElement`)

- **The custom-element plumbing is now core-owned.** The hand-rolled
  `ATTRIBUTE_TABLE`, `observedAttributes`, `attributeChangedCallback`, the
  `AttrParser` helpers, `DUAL_PATH_KEYS`, the microtask reinit batcher, and the
  ~35 property/callback getter/setter pairs in `web-component.ts` are replaced by
  one core `static inputs` table + a `static events` table on `BlissElement`.
  Core owns attribute parsing, property validation, reactivity coalescing,
  reflection, pre-upgrade property lifting, and the managed `on<Name>` handler
  properties. The `DateRangePicker` engine and all CSS are unchanged — only the
  plumbing was swapped. Reactivity is declared per input (`on: 'reinit'` for the
  engine's structural keys, `on: 'update'` for everything it patches in place)
  and bridged via `reinit()` / `update()` / `connect()` / `disconnect()`.
- **New: managed event-handler properties** `onDateSelect`, `onChange`,
  `onCustomAction` — assigning one behaves exactly like `addEventListener` (the
  handler receives the `CustomEvent`). The `date-select` / `change` /
  `custom-action` events themselves are unchanged.
- **New: `el.picker`** getter exposes the live `DateRangePicker` instance (an
  escape hatch; the engine is already a public export).
- **Logging** is now a thin shim over core `createLoggers('DRP', …)`; the
  vendored `loglevel` + `loglevel-plugin-prefix` dependencies are dropped.
  Category loggers keep their names (`renderingLogger`, `uiLogger`, …); the old
  bare `DRP` logger is now `DRP:GENERAL` (`drpLogger`).
- **Global registration** (`window.components['web-daterangepicker']`) now comes
  from core `registerComponent()` instead of a hand-rolled block; `getInstances()`
  is backed by core's live-instance registry.
- **CEM**: `custom-elements-manifest.config.mjs` uses core's `blissAnalyzerConfig()`
  (reads the `static inputs`/`static events` tables); the homegrown
  `cem/attribute-table-plugin.mjs` is removed. Manifest: 56 attributes / 134
  members / 3 events.

### Added

- **IDE autocomplete for the `--drp-*` theming variables.** The 293 component CSS
  variables from `component-variables.manifest.json` now flow into the editor
  outputs — `vscode.css-custom-data.json` (previously an empty stub) and
  `web-types.json` — so consumers get name + description completion for every
  `--drp-*` variable in `.css` files (VS Code via `css.customData`, JetBrains via
  web-types). Wired via core's `cssVariablesFromManifestPlugin()`
  (`@keenmate/web-components-core/cem`), which reads the manifest as the single
  source of truth.

### Fixed

- **The selection summary is now text-selectable.** The calendar root sets
  `user-select: none` so drag-selecting a range never grabs page text — but that
  also blocked copying the summary, which carries informational text (day counts,
  prices, and booking reference codes written via `showSummary()`). `.drp__summary`
  now opts back in with `user-select: text`; the day grid stays unselectable.
- **Month/year rolling selector no longer bleeds onto the sticky header.** On a
  panel short enough to scroll, the selector's `inset: 0` overlay slides up under
  the sticky month/year header. Two issues let the roller items paint over the
  title: the per-month `.drp__rolling-selector` had no background (its border-only
  lists were transparent), and the sticky header's `z-index` (2) sat below the
  selector's (10). Gave the selector an opaque background (parity with the
  already-fixed unified selector) and lifted the header to `z-index: 11`.
- **Badge tooltips no longer render off-screen.** A hovered badge cell gets
  `transform: scale(1.05)`, making it a fixed-positioning containing block; the
  bespoke offset-parent logic returned the badge as its own offset parent (and
  measured the offset parent from the reference instead of the floating element),
  so Floating UI produced negative coordinates. Fixed both, plus upstream in core.
- **`disabledDates` (and other dual-path inputs) property now wins over the
  attribute** when both are set before upgrade — fixed upstream in
  `@keenmate/web-components-core` (pre-upgrade property vs. initial attribute
  ordering) rather than with a component-local guard.

### Positioning — fully routed through `@keenmate/web-components-core/positioning`

**All positioning now goes through core; `@floating-ui/dom` is no longer a direct
dependency.**

- The generic containing-block / drift logic moved to core: the local
  `getFixedPositionOffsetParent` + drift-culprit helpers are gone, and the
  hand-built narrowed-CB platform + drift wiring are replaced by `anchor()`'s
  first-class `fixedContainingBlock: true` + `onDrift(report)` options (one shared,
  tested implementation; the off-screen bug above is fixed there too). `warnDrift`
  keeps only the daterangepicker-branded, once-per-instance message.
- **Action-button tooltips** use core `createTooltip()` — the local
  `src/tooltip.ts` `Tooltip` class is deleted.
- **The calendar popover** uses core `anchor()` (with `maxHeight`, `flipPadding`,
  `autoUpdateOptions: { elementResize: false }`, `fixedContainingBlock` + `onDrift`
  drift check). The former module-level autoUpdate cleanup is now a per-instance
  anchor handle (fixes a latent multi-instance leak).
- **Day/badge tooltips** use core `anchor()` with the `arrow` +
  `fixedContainingBlock` options; the component keeps only what's genuinely its
  own — the hover event-delegation over one shared tooltip element and the per-cell
  HTML content.
- These required additive core enhancements to `anchor()` (arrow / maxHeight /
  flipPadding / autoUpdateOptions / onComputed / fixedContainingBlock / onDrift) so
  nothing is hand-rolled here.

### Dependencies

- Added `@keenmate/web-components-core`. Removed `loglevel`,
  `loglevel-plugin-prefix`, **and `@floating-ui/dom`** — all positioning now goes
  through core (which owns the single pinned `@floating-ui/dom`). The component
  has no direct runtime dependency other than core.

### Docs

- **Audited every example page + `API.md` against the real API** and fixed the
  accumulated drift: removed dead `calendar-open`/`calendar-close`/`input-change`
  event listeners and table rows (the component only emits `date-select` /
  `change` / `custom-action`); corrected the logging docs (no more `picker.logger`
  or `loglevel` — logging is core-provided, `DRP:*` categories); fixed the
  `PureDatePicker` → `DateRangePicker` class name and `mode` → `selectionMode`;
  removed the fictional SCSS story (the package is plain `--drp-*` CSS);
  fixed ActionButton callback signatures (`(picker)` → `(ctx)`/`({ picker })`),
  enum/default errors (`range-disabled-handling` → `disabled-dates-handling`,
  removed non-existent `spacing`/`font-size`/`cell-size` attributes), and
  documented the new `onDateSelect`/`onChange`/`onCustomAction` handler
  properties and the `el.picker` getter.
- **`API.md` reference tables are now generated** from `custom-elements.json`
  (itself generated from the `static inputs`/`static events` tables) via
  `scripts/gen-api-docs.mjs` (`npm run docs:api`, run by `build` after
  `analyze`). The Attributes (56), Properties (84), and Methods (21) tables live
  between `<!-- GEN:… -->` markers and can no longer drift; JSDoc on the public
  methods/getters now feeds both those tables and IDE IntelliSense.

## [2.0.0-rc04] - 2026-07-29 [PUBLISHED]

### Added — Custom-Elements-Manifest + editor autocomplete

- **Custom-Elements-Manifest (CEM) toolchain wired up** — the package now generates and ships `custom-elements.json`, `web-types.json`, and `vscode.html-custom-data.json` (+ `vscode.css-custom-data.json`), giving `<web-daterangepicker>` full tag / attribute / enum-value autocomplete and hover docs in VS Code (via `html.customData`) and JetBrains IDEs (auto-discovered via the `web-types` field). A new `analyze` script runs as part of `npm run build` so the manifest can't drift; artifacts are gitignored (build output) but published via the `files` field.
- **Custom analyzer plugin (`cem/attribute-table-plugin.mjs`)** — the element's ~56 attributes live in the runtime `ATTRIBUTE_TABLE`, reached through a `.map()` spread the analyzer can't statically read, so a stock `cem analyze` emitted zero attributes. The plugin reads `ATTRIBUTE_TABLE` + `NON_PICKER_ATTRIBUTES` from the AST, resolves enum union types from the sibling `as const` arrays, harvests attribute descriptions from the `DatePickerOptions` JSDoc, and curates the three public events (`date-select`, `change`, `custom-action`). Single source of truth — the manifest can't drift from the table.

### Changed

- **`DatePickerOptions` JSDoc overhaul** — inline `//` comments and bare members converted to proper `/** */` JSDoc so every attribute carries an editor hover. Enum options use a consistent house style (a summary line ending `` Default: `x`. ``, then a `` - `value` — description `` bullet list) that renders as a formatted markdown list in the IDE hover. Benefits TypeScript consumers of `DatePickerOptions` too.

### Internal

- Added devDependencies: `@custom-elements-manifest/analyzer`, `custom-element-vs-code-integration`, `custom-element-jet-brains-integration`.
- `package.json`: `customElements` + `web-types` pointer fields, `analyze` script (run first by `build`), manifest artifacts added to `files`, plural `web-components` / `custom-elements` keywords.

## [2.0.0-rc03] - 2026-07-24 [PUBLISHED]

### Added — custom weekday names + declarative name overrides

- **New `weekdayNames` option** (property / `DatePickerOptions`) to override the weekday header labels, closing the asymmetry with the existing `monthNames` override (issue #5). Falls back to locale-based `Intl` short names when unset. The array is **indexed by day-of-week — `[0]`=Sunday … `[6]`=Saturday (matches `Date.getDay()`)** — and `weekStartDay` only rotates the *display*, never this mapping, so labels stay aligned to the real days at any start day.
- **Declarative pipe-delimited attributes `month-names` and `weekday-names`** — both name overrides are now settable in plain HTML, not just via JS properties:
  ```html
  <web-daterangepicker
    week-start-day="3"
    month-names="Leden|Únor|Březen|Duben|Květen|Červen|Červenec|Srpen|Září|Říjen|Listopad|Prosinec"
    weekday-names="Ne|Po|Út|St|Čt|Pá|So"></web-daterangepicker>
  ```
  `month-names` is indexed `[0]`=January … `[11]`=December (matches `Date.getMonth()`); `weekday-names` is Sunday-first as above. Both are dual-path (`ATTRIBUTE_TABLE` + property) — the explicitly-set property wins when both are present — and route through the surgical `updateOptions` path, so changing them re-renders without a full rebuild.
- **Validation with feedback**: a pipe list without exactly 12 / 7 non-empty segments is ignored (locale names used) and emits a `console.warn` naming the attribute and the offending count — no silent failure, no bad-index crash.

## [2.0.0-rc02] - 2026-07-08 [PUBLISHED]

### Added — scoped read-only lock

- **New `lock()` / `unlock()` / `toggleLock()` imperative API with four independent lock aspects** — freeze user interaction while keeping the value readable (unlike `disabled`, which greys the input out and only touches the `<input>`). The motivating case: a user selects a range, a custom confirm button calls the server, and on success the picker is locked so the confirmed range can't be changed. `lock()` with no argument locks everything; `lock(aspect | aspect[])` locks a subset. Aspects (new exported `LockAspect` type):
  - `'selection'` — day clicks, drag-to-adjust endpoints, typed input (input becomes `readOnly`), Today / Now / Clear, and all time-picker interactions.
  - `'navigation'` — month nav (`<` / `>`), PageUp/Down, Ctrl+arrows, `t`/Ctrl+Home/End, and the rolling year/month selector. Guarded at the navigation module choke points, so keyboard-focus month crossings and drag-over-nav auto-advance are blocked too.
  - `'actions'` — the Apply button and custom / preset action buttons.
  - `'open'` — (re)opening the popover in floating & modal modes. Closing (hide / Escape / backdrop) stays allowed so a locked picker is never a keyboard trap.
- **Partial locks compose**: `lock(['selection', 'actions'])` freezes the range and the buttons while leaving `<` / `>` month navigation live — e.g. let a user browse other months after confirming without being able to alter the confirmed range.
- **The lock gates the end user only — the programmatic API is never blocked.** Selection setters (`selectedRanges = …`, `clearSelection()`, etc.) keep working while locked, mirroring how a `readOnly` `<input>` is still settable from JS.
- **Declarative full lock** via the reflected `readonly` boolean attribute / property: `<web-daterangepicker readonly>` or `picker.readonly = true`. Survives the attribute-driven picker rebuild. `readonly` reads back `true` only when every aspect is locked.
- Read helpers: `isAspectLocked(aspect)` and the `lockedAspects` getter (array snapshot). Available on both the web component and the `DateRangePicker` core class.
- CSS: per-aspect root modifiers `.drp__picker--locked-{selection,navigation,actions,open}` (plus a `.drp__picker--locked` marker) supply the affordance — the locked region greys out like a disabled control and stops responding to the pointer, while any unlocked aspect on the same calendar stays live and full-opacity. New `--drp-opacity-locked` token (default `0.6`, inherited from `--drp-opacity-disabled`) controls the greying; set it to `1` to disable it.

## [2.0.0-rc01] - 2026-07-06 [PUBLISHED]

Public-API **signature + naming alignment** sweep — the date-picker equivalent of the `@keenmate/svelte-treeview` rc13 pass. Every callback and every consumer event now takes ONE typed context object drawn from a shared, exported vocabulary (no more positional args, raw `picker: any`, or anonymous inline context types), and the three "feedback" blocks (message / summary / loader) get one symmetric, HTML-accepting imperative API instead of message-only. The loader also becomes a scoped `showLoader(target?)` that can render an in-block spinner in the message or summary block. **Breaking** — no back-compat shims; see the migration table.

### Changed (BREAKING) — one context object per callback

- **Every callback now receives a single context object that extends the new exported `PickerContext` (`{ picker }`)**, so a handler can always reach the instance without re-resolving it. The positional and `picker: any` holdouts are gone:
  - `getDateMetadataCallback(date)` → `getDateMetadataCallback(ctx: DayContext)` — the bare `Date` becomes a full day context (`ctx.date`, `ctx.dateString`, `ctx.picker`, …).
  - All six **`ActionButton`** callbacks (`onClick`, `isVisibleCallback`, `isDisabledCallback`, `getTextCallback`, `getClassCallback`, `getTooltipCallback`) took a raw `(picker)` → now `(ctx: ActionButtonContext)` = `{ picker, action, button, data? }`. `data` carries the button's `data-*` attributes for custom actions (same map the `custom-action` event now exposes), so an `onClick` and the event share one shape.
  - `getMonthHeaderCallback` / `getUnifiedHeaderCallback` took **anonymous inline object types** → promoted to exported `MonthHeaderContext` / `UnifiedHeaderContext` (each `extends PickerContext`).
  - `beforeDateSelectCallback(selection: Date | DateRange)` → `beforeDateSelectCallback(ctx: SelectionContext)` = `{ mode, date?, range?, picker }`. Read `ctx.date` (single) / `ctx.range` (range) instead of narrowing a union.
  - `formatSummaryCallback` argument type renamed `SummaryDetail` → `SummaryContext` (now `extends PickerContext`; still **synchronous** — its return feeds `innerHTML`).
  - `beforeMonthChangedCallback` context type renamed `BeforeMonthChangeContext` → `MonthChangeContext` (now `extends PickerContext`).
  - `DayRenderContext` (used by `renderDayCallback` / `renderDayContentCallback` / `badgeTooltipCallback` / `dayTooltipCallback`) renamed → **`DayContext`**, and reused by `getDateMetadataCallback`. `element` and the selection-state flags (`isSelected`/`isStartDate`/`isEndDate`/`isInRange`) plus `monthIndex` are now optional (the metadata + string-render paths don't populate them).
  - Intentional exception: `customStylesCallback()` stays no-arg — there is nothing meaningful to pass.

### Changed (BREAKING) — events

- **`custom-action` detail is now `{ data: Record<string,string>, picker }`** (was the flat `Record<string,string>`). Read `e.detail.data.myKey` instead of `e.detail.myKey`. Still `bubbles` + `composed`.
- `date-select` / `change` details are now typed as `SelectEventDetail` (formerly an untyped `any`). No runtime shape change; `dateRange` may be `null` in `individual` mode (previously untyped).

### Added — symmetric imperative surface

- **Summary block gets a direct writer, mirroring `showMessage`:** `showSummary(content)` pins custom HTML that survives re-renders (including hover preview) until the next selection change; `hideSummary()` drops the override and re-derives; `refreshSummary()` re-runs derivation now (for async data that arrives after open). Enables the "loader in the summary while a price loads, then show the price" pattern.
- **Scoped loader API:** `showLoader(target?)`, `hideLoader(target?)`, `toggleLoader(target?)` where `target: 'calendar' | 'message' | 'summary'` (default `'calendar'`). `'message'`/`'summary'` render an in-block `.drp__inline-spinner`; `'calendar'` is the existing full overlay (also used automatically around async gates, single-instance so a manual call can't stack a second overlay).
- **`toggleMessage(content?, type?, autoHide?)`** for verb-family completeness alongside `showMessage`/`hideMessage`.
- New exported types from the package entry: `PickerContext`, `DayContext`, `MonthHeaderContext`, `UnifiedHeaderContext`, `SelectionContext`, `MonthChangeContext`, `SummaryContext`, `ActionButtonContext`, `SelectEventDetail`, `CustomActionEventDetail`, `LoaderTarget`.
- **`beforeDateSelectCallback` sees the split pieces:** in range mode with `disabledDatesHandling: 'split' | 'individual'`, the `SelectionContext` now carries `subRanges?: DateRange[]` (split mode — the contiguous envelope carved into enabled-only segments, same as `splitRangeByDisabled()`) and `enabledDates?: Date[]` (split + individual — the flat enabled-day list). Read-only; the callback can validate the pieces without re-deriving them.
- **`beforeDateSelectCallback` can return N ranges:** `BeforeSelectResult.adjustedRanges?: DateRange[]` (range mode, with action `'accept'` or `'adjust'`) replaces the single proposed range with N independent ranges. `selectedRanges` reflects them, the grid highlights each range's start/end/in-range cells, the summary lists them, and `onSelect` receives the `DateRange[]`. The envelope accessors (`selectedStartDate`/`selectedEndDate`) span first-start..last-end. Takes precedence over `adjustedStartDate`/`adjustedEndDate`. Assigning `selectedRanges = [...]` in range mode renders the same way. New core helpers `isRangeStart` / `isRangeEnd` / `isInCommittedRange` back the multi-range-aware decoration. Applies consistently across all three range-commit paths — click, drag-to-select, and typed input.
- **`beforeDateSelectCallback` now runs on typed range completion.** Previously, typing a full `start - end` range into the input committed it directly and bypassed the validation gate; now completing the second date runs the same async callback (and honors `adjustedRanges` / `adjust` / `restore` / `clear`) as clicking or dragging. Single-date typing is unchanged. The three commit paths were unified onto one shared applier (`applyValidatedRangeSelection`) so they can no longer drift.
- CSS: `.drp__inline-loader` + `.drp__message--loading` / `.drp__summary--loading` (hide the block's content and center the loader over it while active), plus the `--drp-loader-inline-size` token. The internal loader classes are `--drp-loader-*`-themed: `.drp__loader-overlay` (backdrop) and `.drp__loader` (the loader element, generically named since it needn't be a spinner).

### Changed (BREAKING) — state accessor alignment

Second alignment pass, this time on the **state surface**. The instance carried two names for the same concept (a raw public field *and* a `*Reactive` getter/setter), read-only display state under `showing*` / `*Internal` names, and dead/stale mirror arrays. The rule now: **the clean name is the accessor; raw storage is private.** Settable state exposes a proper get/set; read-only state exposes a get; constraint helpers drop the `*Internal` suffix.

- **Selection** — the `*Reactive` suffix is gone; the plain name is now the reactive get/set, so `picker.selectedDate` (and `el.selectedDate`) is the property a programmer expects — assigning re-renders and syncs the input; the old raw fields are private.
  - `selectedDateReactive` → **`selectedDate`** (get/set); raw `selectedDate` field → private `_selectedDate`.
  - `selectedDatesReactive` → **`selectedDates`**; `selectedRangesReactive` → **`selectedRanges`** (same treatment).
  - New read-only `selectedStartDate` / `selectedEndDate` getters (set a range via `selectedRanges`); raw fields privatized.
  - New `selectedTime` get/set. **`selectedDatetime` is now settable** — the setter accepts a `Date` *or ISO string* and splits it into the date + time parts (so you can round-trip a datetime straight from an API/DB without splitting it yourself).
- **Displayed state** — `monthDates` (a public `Date[]`) is replaced by the derived, always-in-sync **`visibleMonths: MonthDisplay[]`** (now carrying `firstDate` / `lastDate` / `gridStart` / `gridEnd` per column), plus **`visibleMonthDates`** (the `Date[]` mirror) and **`visibleDateRange`** (`{ start, end }` grid envelope). The dead `displayMonths` mirror array is removed. `showingRollingSelector` → **`rollingSelectorOpenByColumn`**; `showingUnifiedRollingSelector` → **`isUnifiedRollingSelectorOpen`**. Dead `currentDate` field → **`today`** getter (fresh, normalized to 00:00).
- **Constraints** — `*Internal` suffixes dropped and names aligned to the "available" vocabulary: `getEffectiveYearRange` → **`getAvailableYearRange`**, `getEffectiveMonthRange` → **`getAvailableMonthRange`**, `isDateDisabledInternal` → **`isDateDisabled`**, `getDayMetadataInternal` → **`getDayMetadata`**.
- `MonthDisplay` gains `firstDate`, `lastDate`, `gridStart`, `gridEnd` (all `Date`).

### Migration

| Old | New |
|---|---|
| `getDateMetadataCallback(date)` | `getDateMetadataCallback(ctx)` → `ctx.date` |
| `onClick(picker)` / `isVisibleCallback(picker)` / `getTextCallback(picker)` / … | `(ctx)` → `ctx.picker`, `ctx.action`, `ctx.button`, `ctx.data` |
| `beforeDateSelectCallback((dateOrRange) => …)` | `beforeDateSelectCallback((ctx) => …)` → `ctx.date` / `ctx.range` |
| `getMonthHeaderCallback(({month, monthName, year}) => …)` | same fields, now typed `MonthHeaderContext` (+ `ctx.picker`) |
| `getUnifiedHeaderCallback(({firstMonth, …}) => …)` | typed `UnifiedHeaderContext` (+ `ctx.picker`) |
| type `DayRenderContext` | type `DayContext` |
| type `SummaryDetail` | type `SummaryContext` |
| type `BeforeMonthChangeContext` | type `MonthChangeContext` |
| `e.detail.myKey` (custom-action) | `e.detail.data.myKey` |
| *(summary was callback-only)* | `showSummary(html)` / `hideSummary()` / `refreshSummary()` |
| *(loader was internal)* | `showLoader(target?)` / `hideLoader(target?)` / `toggleLoader(target?)` |
| CSS `--drp-loading-overlay-bg` | `--drp-loader-overlay-bg` |
| CSS `--drp-loading-spinner-size` | `--drp-loader-size` |
| CSS `--drp-loading-spinner-border-width` | `--drp-loader-border-width` |
| CSS `--drp-loading-spinner-color` | `--drp-loader-color` |
| CSS `--drp-loading-spinner-accent` | `--drp-loader-accent` |
| `picker.selectedDateReactive` | `picker.selectedDate` (get/set) |
| `picker.selectedDatesReactive` | `picker.selectedDates` (get/set) |
| `picker.selectedRangesReactive` | `picker.selectedRanges` (get/set) |
| `picker.selectedStartDate = d` / `selectedEndDate = d` (raw write) | `picker.selectedRanges = [{ start, end }]` (start/end are now read-only) |
| *(selectedDatetime was read-only)* | `picker.selectedDatetime = date \| isoString` (splits into date + time) |
| `picker.monthDates` | `picker.visibleMonthDates` (or `visibleMonths[i].firstDate`) |
| `picker.displayMonths` | `picker.visibleMonths` (`{ month, year, firstDate, lastDate, gridStart, gridEnd }`) |
| *(no visible-grid range accessor)* | `picker.visibleDateRange` → `{ start, end }` |
| `picker.showingRollingSelector` | `picker.rollingSelectorOpenByColumn` |
| `picker.showingUnifiedRollingSelector` | `picker.isUnifiedRollingSelectorOpen` |
| `picker.getEffectiveYearRange()` / `getEffectiveMonthRange()` | `getAvailableYearRange()` / `getAvailableMonthRange()` |
| `picker.isDateDisabledInternal(d)` | `picker.isDateDisabled(d)` |
| `picker.getDayMetadataInternal(d)` | `picker.getDayMetadata(d)` |

## [1.14.0-rc02] - 2026-06-16 [PUBLISHED]

Naming-alignment pass against the BlissFramework web-component guidelines plus one behavior fix and a handful of structural polish items. Closes five auto-script flags by renaming TS types, boolean public attributes, two internal handler methods, one internal type alias, and a CSS modifier class; adds three CSS-level structural fixes (FOUC, `:host` display, `--drp-font-family` declaration) and a discovery aid for the consumer-data classifier convention. **Breaking change** for any consumer that depends on the old names — see migration table below.

### Added — structural CSS fixes

- **FOUC prevention** — `src/css/base.css` now declares `web-daterangepicker:not(:defined)` reserving the input footprint (`inline-block`, min-height matching the default 35px input) while the custom element is undefined. Eliminates the flash + layout shift between page parse and `customElements.define(...)` upgrade. Ships in light DOM via `dist/style.css`.
- **`:host { display: block }`** in `src/css/variables.css`. Custom elements default to `display: inline`; the explicit declaration prevents the picker from collapsing to inline-level layout and breaking input width / popover offset math.
- **`--drp-font-family` declared on `:host`** with the `var(--base-font-family, inherit)` chain. Consumers can now override `--drp-font-family` on the host element and have it actually take effect — previously the variable was read but never declared, so overrides were ignored.

### Added — classifier convention discovery examples

- **`examples-badges-tooltips.html`** gained a "Consumer-Data Classifier Classes" section with three demos: built-in `dayClass: 'event' | 'holiday'` tints (consume `--drp-event-color` / `--drp-holiday-color`); built-in `badgeClass: 'badge-number' | 'badge-count' | 'badge-text'` styles (consume `--drp-badge-*-bg` / `--drp-badge-*-color`); a custom-classifier demo (`'salsa' | 'rumba' | 'pilates'`) showing how to ship classifier CSS into the shadow DOM via `customStylesCallback`.
- **`examples-theming.html`** Test 9 panel — three pickers with identical data, only `--drp-*` overrides differ. Shows that recoloring the built-in classifier conventions doesn't require a CSS rewrite.

### Renamed — TS types (closed-set suffix compliance)

| Old name | New name | Used at |
|---|---|---|
| `FormatInfo` | `FormatOptions` | `import { FormatOptions } from '@keenmate/web-daterangepicker'` |
| `TimeFormatInfo` | `TimeFormatOptions` | Internal; surfaced via time-mode callbacks |
| `DateInfo` | `DayMetadata` | Return type of `getDateMetadataCallback` |
| `SummaryCallbackData` | `SummaryDetail` | Argument to `formatSummaryCallback` |
| `DayRenderData` | `DayRenderContext` | Argument to `renderDayCallback` / `renderDayContentCallback` |
| `ClickEventType` | `ClickEventName` | Internal-only; not exported from package barrel |

### Renamed — boolean public attributes (is/should/has/can prefix per C-NC-3)

| Old HTML attribute | New HTML attribute | Old JS key | New JS key |
|---|---|---|---|
| `show-seconds` | `is-seconds-shown` | `showSeconds` | `isSecondsShown` |
| `show-now-button` | `is-now-button-shown` | `showNowButton` | `isNowButtonShown` |
| `close-on-scroll` | `should-close-on-scroll` | `closeOnScroll` | `shouldCloseOnScroll` |
| `unified-navigation` | `is-unified-navigation-enabled` | `unifiedNavigation` | `isUnifiedNavigationEnabled` |
| `unified-header-interactive` | `is-unified-header-interactive` | `unifiedHeaderInteractive` | `isUnifiedHeaderInteractive` |
| `highlight-disabled-in-range` | `should-highlight-disabled-in-range` | `highlightDisabledInRange` | `shouldHighlightDisabledInRange` |
| `show-today-button` | `is-today-button-shown` | `showTodayButton` | `isTodayButtonShown` |
| `show-clear-button` | `is-clear-button-shown` | `showClearButton` | `isClearButtonShown` |
| `show-apply-button` | `is-apply-button-shown` | `showApplyButton` | `isApplyButtonShown` |
| `show-summary` | `is-summary-shown` | `showSummary` | `isSummaryShown` |

`unified-navigation-anchor-index` / `unifiedNavigationAnchorIndex` was NOT renamed — it's a numeric index, not a boolean, and the prefix rule doesn't apply.

### Renamed — internal handler methods (C-NC-9)

| Old | New |
|---|---|
| `DateRangePicker.startDrag(...)` | `DateRangePicker.handleStartDrag(...)` |
| `DateRangePicker.onDragMove(...)` | `DateRangePicker.handleDragMove(...)` |

The pure-function namespace (`Interaction.startDrag`, `Interaction.onDragMove`) keeps its original names — those are Service-layer collaborators, not handler methods.

### Renamed — CSS modifier class (BEM compliance)

| Old | New |
|---|---|
| `.drp-transitions-enabled` (single hyphen) | `.drp__picker--transitions-enabled` (full BEM block-modifier) |

The `enable-transitions` HTML attribute name is unchanged; only the internal class flipped. This was part of the v1.14.0-rc01 → rc02 BEM cleanup.

### Removed — no backwards-compat aliases

This release ships **no `@deprecated` aliases**. Old names will produce TypeScript compile errors and HTML attribute reads will return `null`. Consumers must update their integration code at upgrade time. If you need a transitional window, pin to `1.14.0-rc01`.

### Migration recipe

Find-and-replace (case-sensitive) for each row above. The `unified-navigation` rename has a substring collision with `unified-navigation-anchor-index` — rename the longer name first (or use word-boundary regex) so it survives the rename pass.

### Fixed — sibling-picker overlap on focus switch

Clicking from input A to input B while picker A's popover was open showed both popovers stacked for ~150–300ms before A closed. The `outsideClick`-driven hide on A only fires at the document `click` event, which is several event-loop ticks after picker B's `pointerdown` listener fires `show()`. The visible gap was the natural mousedown → click delay, not a CSS transition.

The existing `drp-picker-activated` custom event (dispatched by `setCalendarActive()` on every `show()`) already broadcasts to sibling pickers — previously they only used it to flip `isCalendarActive = false` for keyboard-focus tracking. The handler at `src/date-picker.ts:111-119` now also calls `hide()` when the receiving picker's popover is currently visible, collapsing the overlap window to a single paint frame. `hide()` is a no-op for inline-mode pickers, so they're untouched.

### Validator status after this release

Closes C-CST-8, C-NC-3, C-NC-6 (documented), C-NC-9, C-NC-11. C-CSS-7 / C-NC-8 remain ⚠️ Exception (consumer-data discriminator classes — see `README.md → ## Known Limitations`). README migration (8 C-RS-* checks) is the next outstanding work item.

---

## [1.14.0-rc01] - 2026-06-11 [PUBLISHED]

Release candidate consolidating three waves of work since v1.13.0: foundational time/datetime picker (originally drafted as v1.14.0), three new time-display UIs — clock + wheel + compact (v1.15.0), and the dark-mode + positioning + cross-component theming alignment work (v1.16.0). Mirrors web-multiselect v1.11.0 so KeenMate components stay coherent. Published under the `rc` dist-tag; `latest` stays at v1.13.0 until the rc is promoted.

### Added — Time picker and datetime mode

- **New `picker-mode` attribute** with three values: `date` (default, unchanged), `time` (rolls-only popover for picking hours/minutes), and `datetime` (calendar grid and time rolls side-by-side in one popover). Orthogonal to the existing `selection-mode` — date mode keeps the full single/range/multiple matrix. Time and datetime modes are single-only in this rc; range/multiple silently falls back with a console warning (range datetime will land later).
- **Rolling-list time rolls** reuse the existing year/month rolling-selector UI pattern (`.drp__rolling-list` + `.drp__rolling-item`) so they inherit theming hooks for free. Two-to-four columns: hours, minutes, optional seconds, optional AM/PM. Click an item to commit; the highlighted item snaps to the current selection.
- **Time configuration attributes:**
  - `time-format-mask` — tokens `HH`/`H`/`hh`/`h`/`mm`/`m`/`ss`/`s`/`a`. Default `HH:mm`. AM/PM column appears when the `a` token is present.
  - `display-time-format-mask` — parallel to `display-format-mask` for localized placeholder.
  - `time-step` — minute/second increment shown in the rolls (e.g., `time-step="15"`). Default `1`.
  - `hour-cycle` — `h12` or `h24`. Auto-derived from the mask (`a` token → h12); explicit attribute wins.
  - `show-seconds` — adds the seconds roll. Auto-derived from `s` token in the mask; explicit attribute wins.
  - `show-now-button` — adds a "Now" button next to Today/Clear/Apply. Default true in time/datetime, ignored in date mode.
- **`autoClose` default flips to `'apply'`** in time/datetime modes so each roll-click doesn't slam the popover shut between hour and minute. User-supplied `auto-close` still wins.
- **`normalizeDate()` gained a `preserveTime` flag** (default `false` — existing callers unchanged). `initialDate` parsing flips it on in time/datetime modes, so `initial-date="2026-05-23T14:30"` survives both the parse and ISO string handling. Other call sites (`minDate`, `maxDate`, `disabledDates`, day-iteration helpers) stay midnight by design.
- **Locale strings:** added `time`, `now`, `am`, `pm` to `LocaleStrings`. Hardcoded for the four bundled locales (en/de/fr/es). `customStrings` override still works.
- **CSS surface:** new `time-picker.css` partial. New variables `--drp-time-picker-gap`, `--drp-time-picker-padding`, `--drp-time-picker-roll-min-width`, `--drp-time-picker-roll-min-height` (180px default, intrinsic floor for the rolls in time-only mode), `--drp-time-picker-separator-color`, `--drp-time-picker-label-color`, `--drp-time-picker-main-gap`, `--drp-datetime-min-width` (560px default, popover comfort floor in datetime mode). New BEM classes `.drp__main` (datetime row wrapper), `.drp__time-picker`, `.drp__time-rolls`, `.drp__time-column`, `.drp__time-column-header`, `.drp__time-roll`, `.drp__time-separator`, `.drp__time-label`, plus root modifiers `.drp__picker--time` and `.drp__picker--datetime`. `@media (max-width: 600px)` collapses datetime to a vertical stack on narrow viewports / modal mode.
- **New `examples-time-picker.html`** with 8 scenarios covering the format mask permutations, time-step, seconds, datetime, the range fallback, and ISO-datetime `initial-date`.

### Added — Three new time-display UIs (clock + wheel + compact)

`time-display` now accepts **four** values: `rolls` (default, unchanged behavior), `clock`, `wheel`, and `compact`. Rolls stays the default — no migration required. All three new modes work in `picker-mode="time"` and `picker-mode="datetime"` and reuse the existing `selectHour` / `selectMinute` / `selectSecond` / `selectAmpm` / `commitTimeSelection` pipeline, so theming tokens (`--drp-accent-color` etc.) cascade automatically and Apply/Cancel/Now buttons work unchanged.

#### Clock-face time picker (`time-display="clock"`)

- **Two-step Material flow.** Header shows the current selection as big `HH:MM` digit buttons. The dial starts on hours; clicking an hour auto-advances to the minutes face. Clicking either digit in the header jumps back to that step. The face re-opens on the hours step every time the popover opens.
- **h24 dual ring.** Outer ring 1-12, inner ring 13-24 with 24 sitting at the 12-o'clock position (so the dual ring reads as "top = midnight + noon"). The hand length shortens to point at the inner ring when an h24 inner-ring value is selected. h12 mode uses the outer ring only plus the AM/PM toggle.
- **`60 % time-step === 0` enforced in clock mode.** Non-divisor steps (e.g., `time-step="7"`) log a console warning and fall back to `time-step=1`. The rolls mode is unaffected — it still handles arbitrary steps. Valid clock steps: 1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30. For steps ≥ 5, only valid values get labels; for steps in {1,2,3,4}, labels stay at the 12 standard 5-minute marks and clicks snap to the nearest valid value.
- **Seconds dropped in clock mode.** A third clock step would clutter past usefulness; if `show-seconds=true` is set alongside `time-display=clock`, a warning fires and the seconds value stays at 0 (the format mask is still honored, e.g. `HH:mm:ss` produces `14:30:00`). Set `time-display=rolls` to pick seconds.
- **Header AM/PM indicator (h12 only).** After the `HH : MM` digits, a small `AM`/`PM` label surfaces the current half so it's legible without scanning down to the toggle buttons. Falls back to the focus-hour-derived half before the user commits, and the toggle buttons honor the same fallback so the indicator and the buttons never disagree.
- **Hover preview + rim selection (Material-style).** Hovering a number now paints a semi-transparent accent circle (same `color-mix` recipe and 18% opacity as the range-mode day hover-preview, so the two interactions feel coherent). Click commits and the value gets a rim (inset box-shadow) instead of a solid fill — the value text stays readable, the rim frames it. The marker tracks the focused value (committed if any, otherwise the open-time snapshot) so the hand and the rim always agree, including on first render.
- **No separate hand tip.** Original Material-style translucent tip ball was removed in favor of the rim above. The hand is just a clean line, shortened by half a button-size so it terminates at the rim's near edge instead of running through the value's center.
- **CSS surface:** new `clock-picker.css` partial. New variables `--drp-clock-size`, `--drp-clock-face-bg`, `--drp-clock-radius-outer` / `--drp-clock-radius-inner` / `--drp-clock-radius-minute`, `--drp-clock-number-size` / `--drp-clock-number-size-inner`, `--drp-clock-number-font-size`, `--drp-clock-number-color`, `--drp-clock-number-bg-hover` (resolves to the semi-transparent accent preview), `--drp-clock-number-rim-color` / `--drp-clock-number-rim-width`, `--drp-clock-hand-color` / `--drp-clock-hand-width` / `--drp-clock-hand-pivot-size`, `--drp-clock-header-digit-font-size` / `--drp-clock-header-digit-color` / `--drp-clock-header-digit-color-active`, `--drp-clock-header-sep-color`, `--drp-clock-ampm-*`. New BEM classes `.drp__clock-picker`, `__clock-header`, `__clock-header-digit` (+ `--active`), `__clock-header-sep`, `__clock-header-ampm`, `__clock-face`, `__clock-number` (+ `--inner`, `--selected`), `__clock-hand` (+ `--outer` / `--inner` / `--minute` ring modifiers), `__clock-ampm`, `__clock-ampm-button` (+ `--selected`).
- **5 new clock demos in `examples-time-picker.html`:** h12-with-AMPM, h24-dual-ring, 15-minute-step, non-divisor-step (warning fires), and datetime side-by-side. Sizing demo (`examples-sizes.html`) and theming demo (`examples-theming.html`) also gained clock variants exercising scale and theme overrides.

#### Wheel barrel time picker (`time-display="wheel"`)

iOS UIPickerView aesthetic: snap-scrolling columns for hours, minutes, optional seconds, and optional AM/PM, with a center selection band that frames the active value and top/bottom fade gradients that produce the curved-barrel look.

- **Scroll-to-commit.** Each column commits its centered value automatically once scrolling settles (120 ms debounce on `scroll`). Clicking any visible row smoothly scrolls it to the center band and commits at the end of the animation. No per-item selected highlight — the band IS the selection indicator.
- **Supports every `time-step`.** Unlike the clock face, the wheel works with any step (1, 7, 13, anything) because rows are linear, not angular. The minutes/seconds columns just enumerate `0, step, 2·step, …` and snap clicks to the nearest valid value.
- **Seconds supported.** Three- or four-column layout when `time-format-mask` contains `s` / `ss`.
- **h12 mode** appends a narrow AM/PM column with the same band + snap behavior; toggling the AM/PM half shifts the hour-of-day accordingly (matches the rolls' `selectAmpm` semantics).
- **Coherent scaling.** All metrics (band height, item height, fade height, column min-width) derive from `--drp-rem` and `--drp-wheel-item-height`, so the whole barrel scales together when the host element resizes.
- **CSS surface:** new `wheel-picker.css` partial. New variables `--drp-wheel-bg`, `--drp-wheel-band-bg`, `--drp-wheel-item-height` (drives band + fade), `--drp-wheel-item-font-size`, `--drp-wheel-item-color`, `--drp-wheel-item-color-hover`, `--drp-wheel-item-color-selected`, `--drp-wheel-column-gap`, `--drp-wheel-column-min-width`, `--drp-wheel-ampm-min-width`, `--drp-wheel-min-height`, `--drp-wheel-fade-height`. New BEM classes `.drp__wheel-picker`, `__wheel-rolls`, `__wheel-band`, `__wheel-column-wrapper`, `__wheel-column-header`, `__wheel-column` (+ `--ampm`), `__wheel-item` (+ `--selected`).

#### Compact pills time picker (`time-display="compact"`)

iOS 14+ aesthetic: tappable HH : MM (and optional SS) pills with optional AM/PM toggle. The calmest of the four UIs — basically inline numeric inputs styled as accent-colored pills. Fits naturally into form layouts.

- **Tap to type.** Clicking a pill enters edit mode (`contentEditable`) and selects the current text so the first keystroke replaces it. Enter or blur commits; Escape reverts to the previous value.
- **Keyboard increments.** While editing, Arrow Up/Down nudge by one (for hours) or by `time-step` (for minutes/seconds), keeping the pill in edit mode for further bumps.
- **Clamp + snap on commit.** Hours clamp to `[1..12]` (h12) or `[0..23]` (h24); minutes/seconds clamp to `[0..59]` and snap to the nearest multiple of `time-step` (so `time-step="15"` + typing `:22` commits as `:15`).
- **Renderer preserves edit state.** A sibling field's commit triggers a re-render, but the in-edit pill is skipped (`isContentEditable` guard) so typing isn't blown away mid-flight.
- **Uncommitted state visually distinct.** Pills show the open-time snapshot in a quieter weight/color until the user actually types — same focus-value pattern used by the rolls/clock/wheel.
- **CSS surface:** new `compact-picker.css` partial. New variables `--drp-compact-pill-bg` (defaults to accent @ 12%), `--drp-compact-pill-bg-hover` (accent @ 20%), `--drp-compact-pill-color`, `--drp-compact-pill-color-uncommitted`, `--drp-compact-pill-font-size`, `--drp-compact-pill-padding-v` / `-h`, `--drp-compact-pill-focus-ring`, `--drp-compact-sep-color`, `--drp-compact-ampm-bg` / `-bg-selected`, `--drp-compact-ampm-color` / `-color-selected`. New BEM classes `.drp__compact-picker`, `__compact-row`, `__compact-pill` (+ `--committed`), `__compact-sep`, `__compact-ampm`, `__compact-ampm-button` (+ `--selected`).

#### Demos (all three new pickers)

`examples-time-picker.html` gained 10 new cards: 5 wheel variants (h24 default, h12 with AM/PM, with seconds, 5-minute step, datetime side-by-side) and 5 compact variants (h24 default, h12, with seconds, 15-minute step, datetime). `examples-sizes.html` and `examples-theming.html` both gained wheel + compact sections exercising scale (small/medium/large) and theme overrides (green/red/purple/dark).

### Added — Dark mode, layout cascade, and positioning

- **`light-dark()` defaults across the color palette** — Every `--base-*` fallback that previously held a hardcoded light color now resolves via `light-dark(<light>, <dark>)`. When the consumer's page declares `color-scheme: dark` anywhere in the ancestor chain (`:root`, `body`, etc.), the picker picks up readable dark defaults automatically — no need to enumerate ~15 variable overrides. Affected variables: `--drp-text-primary`, `--drp-text-secondary`, `--drp-border-color`, `--drp-input-bg`, `--drp-dropdown-bg`, `--drp-tooltip-bg`, `--drp-tooltip-text-color`, `--drp-loading-overlay-bg`, and the full `--drp-message-{error,warning,info,success}-{bg,color,border}` palette.
- **Drift-detection warning for calendar positioning edge cases** — Every position pass verifies the calendar landed where the library told the browser to put it. If it drifts (e.g. an ancestor establishes a fixed-positioning containing block via a CSS property the library's heuristic doesn't recognize), a `console.warn` fires once per picker instance naming the likely culprit element and its responsible CSS, plus an actionable fix: replace `contain:` / `container-type:` on the ancestor with `transform: translateZ(0)`, or move the trigger out of that subtree.
- **`test/dark-mode.html` + `e2e/dark-mode.spec.ts`** — fixture and 4-spec contrast suite. Verifies day hover and selected states maintain WCAG-AA contrast (≥ 3:1) on a dark page across three configurations: fully-themed, minimal-override, and pure OS-color-scheme inheritance with zero overrides.
- **Framework-class and per-instance dark/light mode selectors** in a new `src/css/dark-mode.css` partial. `:host-context([data-theme="dark"])`, `:host-context([data-bs-theme="dark"])` (Bootstrap 5.3+), and `:host-context(.dark)` (Tailwind) now flip the picker to dark when a framework class is set on any ancestor — previously only the page-level `color-scheme: dark` signal worked. Per-instance `<web-daterangepicker data-theme="dark">` on the host element gives the picker its own theme regardless of the surrounding page. Symmetric `light` selectors restore the light palette so a single widget can be forced back to light on an otherwise-dark page.
- **CSS cascade layers** in `src/css/main.css`. The stylesheet now declares `@layer variables, component, overrides;` and every `@import` lands in its layer. Consumers get a clean override contract: any unlayered `web-daterangepicker { … }` rule wins without `!important`; any `:root { --base-X: … }` declaration beats the variables layer; the dark-mode blocks (in `overrides`) can be overridden via consumer `@layer overrides { … }` or unlayered rules.
- **Canonical Tier-2 file set** in `src/css/` — every component in the KeenMate suite now ships with the same fixed set of stylesheets, so a developer learning the second one already knows the file layout. New files: `controls.css` (input field + wrapper), `floating.css` (tooltips; the popover root chrome stays in `base.css`), `states.css` (cross-feature state modifiers — opt-in transitions, inline-mode root modifier), `animations.css` (the `drp-spin` `@keyframes`). The old `tooltips.css` and `modifiers.css` partials were merged into the new files and removed.

### Changed

- **BEM short-prefix class names.** Every shadow-DOM class was renamed to follow the canonical `.<prefix>__<element>` pattern documented in the cross-component guidelines. The root container `.drp-date-picker` becomes `.drp__picker`; every element class drops the `-date-picker` segment; the legacy `.drp-date-picker-input*` aliases and the standalone `.drp-input*` are unified under `.drp__input*`. Migration table for the most common selectors:

  | pre-rc | 1.14.0-rc01 |
  |--------|-------------|
  | `.drp-date-picker` | `.drp__picker` |
  | `.drp-date-picker--inline` | `.drp__picker--inline` |
  | `.drp-date-picker--modal` | `.drp__picker--modal` |
  | `.drp-date-picker__day` | `.drp__day` |
  | `.drp-date-picker__day--selected` | `.drp__day--selected` |
  | `.drp-date-picker__month` | `.drp__month` |
  | `.drp-date-picker__rolling-item` | `.drp__rolling-item` |
  | `.drp-date-picker__action-btn` | `.drp__action-btn` |
  | `.drp-date-picker__tooltip` | `.drp__tooltip` |
  | `.drp-input`, `.drp-date-picker-input` | `.drp__input` |
  | `.drp-input--xs`, `.drp-date-picker-input--xs` | `.drp__input--xs` |

  Public API impact: **none for variable-only theming**. Internal class names live in the shadow DOM and aren't reachable from light-DOM CSS, so consumers using `:root { --drp-X: ... }` or `web-daterangepicker { --drp-X: ... }` see no change. Anyone using `customStylesCallback` to inject CSS into the shadow root must update their selectors to the new names. Bundled built CSS shrunk ~7% as a side benefit of the shorter class names.

- **`--base-*` theming taxonomy aligned with cross-component naming.** The picker now reads the more specific hover/active/elevated/inverse vars. Consumer-side migration table:

  | Read pre-rc | Now (1.14.0-rc01) |
  |---|---|
  | `--base-main-bg` (for hover surfaces) | `--base-hover-bg` |
  | `--base-hover-bg` (for active surfaces) | `--base-active-bg` |
  | `--base-dropdown-bg` | `--base-dropdown-bg` → `--base-elevated-bg` (chain) |
  | `--base-tooltip-bg` | `--base-tooltip-bg` → `--base-inverse-bg` (chain) |

  Consumers driving the picker's hover color via `--base-main-bg` should set `--base-hover-bg` explicitly going forward (the picker now picks up cross-component hover semantics from there). `--base-dropdown-bg` and `--base-tooltip-bg` continue to work as primary overrides; the new chain only adds a second-tier fallback. Aligns with web-multiselect 1.11.0's taxonomy so apps mixing KeenMate components can theme both via one shared base layer.
- **`--drp-primary-bg` hover color now stays visible on dark themes without extra overrides.** It used to fall back to a flat `var(--base-main-bg, #f3f4f6)`, which made the hover state collapse onto the panel background on dark themes (illegible). Now mixes 8% of `--drp-text-primary` into `--base-main-bg`, so the hover is always a visible step toward the text — darker on light themes, lighter on dark. `--drp-primary-bg-hover` uses the same pattern with 14%.
- **Message colors (`--drp-message-{error,warning,info,success}-*`) gained dark-mode companions.** Previously hardcoded bright light-mode pastels (`#fef2f2`, `#fffbeb`, …) that read poorly on dark surfaces. Now resolve via `light-dark()` to muted, accent-tinted dark substrates with their lighter hue companions for text — visually distinct on either page background without consumer overrides.
- **Range-fill / hover-preview / drag-preview / drag-invalid backgrounds now adapt opacity per color-scheme.** The mix recipe `color-mix(accent X%, transparent)` was calibrated against white panels where the accent is darker than bg; the same X produces a barely-perceptible step on dark themes where the accent is typically *lighter* than bg (tokyo-night, dracula, etc.). Each of the seven day-state opacity tokens (`--drp-day-in-range-bg-opacity`, `--drp-day-in-range-hover-bg-opacity`, `--drp-day-hover-preview-bg-opacity`, `--drp-day-hover-preview-invalid-bg-opacity`, `--drp-day-drag-preview-bg-opacity`, `--drp-day-drag-preview-edge-bg-opacity`, `--drp-day-drag-invalid-bg-opacity`) gained a `-dark` companion (~1.6× the light value) and the partials now consume newly-composed `--drp-day-{in-range,in-range-bg-hover-color,hover-preview,hover-preview-invalid,drag-preview,drag-preview-edge,drag-invalid-bg-mix}-bg` color tokens that pick the right opacity via `light-dark()`. Light themes render verbatim; dark themes get a visibly tinted cell at the same recipe ratio. Consumers can override either side of the pair, or replace the composed color outright. Same treatment applied to `--drp-clock-number-bg-hover` (clock face hover preview reuses the day token).

### Fixed — Time picker / datetime dogfooding

- **Time selection split into three separate fields.** `selectedDate` stays date-only (date/datetime modes), `selectedTime: SelectedTime | null` holds nullable `{hour, minute, second, ampm}` parts, and a `selectedDatetime` derived getter composes the two when needed. Replaces the earlier "Y/M/D pinned to today + flags array" shape — single source of truth per field, no double-bookkeeping between the picker's internal `Date` and the committed values.
- **`showApplyButton` now flips alongside `autoClose`** in time/datetime modes. Previously only `autoClose='apply'` was set by default, so the Apply button was required to commit but never rendered — every time selection silently vanished on close. Both options now flip together; explicit user overrides still win.
- **`formatInputValue` recognized time-only mode**. The previous gate on `selectedDate` made the input stay empty in time mode even after Apply (no date is set in time mode by design). New `pickerMode === 'time'` branch formats from `selectedTime`.
- **Rolls re-center on every open with a pre-existing selection.** `show()` now sets a one-shot `forceTimePickerScroll` flag and re-renders the time picker on each open in time/datetime modes. The "already visible" early-return in `scrollFocusIntoView` is bypassed when the flag is set, so a `selectedTime` from `initial-date` (or from a prior committed value) always lands centered.
- **h12 hour click was a no-op (rolls).** The roll items emitted `data-hour-12` but the click router read `el.dataset.hour12` — per the DOMStringMap rule, a hyphen followed by a digit is not consumed, so `hour-12` stays `hour-12` in the dataset. Renamed to `data-hour12` so it camelCases cleanly. h24 mode was unaffected (already `data-hour`).
- **Datetime layout: calendar + time picker now actually render side-by-side.**
  - Removed `container-type: inline-size` on `.drp__picker--datetime`. Inline-size containment by spec makes the element's width independent of its contents, which pinned the popover at the `min-width` floor and squeezed the calendar below its 280px intrinsic minimum. The `@container` query was replaced with a `@media (max-width: 600px)` viewport breakpoint, which is the appropriate scoping for a `position: fixed` popover.
  - Set a 560px `min-width` floor on the popover via `--drp-datetime-min-width` so the row layout has room before the breakpoint kicks in.
  - Dropped `min-width: 0` on the inner `__main > __months` and `__time-picker` rules so each panel's intrinsic min-content propagates and the popover grows naturally to fit calendar (~280px) + time picker (~280-320px depending on `show-seconds` / `hour-cycle`) + gap.
- **Time-only mode skips the `__main` wrapper** entirely and mounts the time picker as the direct flex-column child of the popover. Avoids an unnecessary scroll container and matches the date-only path's "single primary child" shape.
- **`__main` scrollbar artifacts**. Originally had `overflow-y: auto`, which per CSS spec coerces `overflow-x: visible` to `auto` (the one-axis rule), producing a spurious horizontal scrollbar at the bottom of the popover. Now `overflow: hidden`, with the inner `__main > __months` carrying its own `overflow-y: auto; overflow-x: hidden` for tall multi-month layouts.
- **Focused-day outline no longer clipped at the calendar's left edge in datetime mode.** The `padding-inline: 4px` allowance from `base.css` only matches `.drp__picker > __months` (direct child) and didn't apply once `__main` sat in between. Mirrored the padding onto the `__main > __months` rule.
- **Time rolls fill the available height to match the calendar.** Previously a fixed `max-height: 280px` cap left a gap below the rolls; the obvious fix (drop the cap, let the rolls flex-grow) made the rolls' 24-hour intrinsic content push the popover to ~960px. Final shape: `flex: 1 1 0` on the roll — basis 0 contributes no intrinsic height, so `__main` is driven by the calendar, `__time-picker` stretches to match via `align-items: stretch`, and the roll grows to fill whatever vertical space the time picker has left.
- **Time-only rolls render at any scale.** With `flex: 1 1 0` and `min-height: 0`, the whole column chain collapsed to zero when nothing in the row provided an intrinsic height — i.e. time-only mode without an AM/PM column (whose own `min-height` was previously the only thing pushing the row open). Added `--drp-time-picker-roll-min-height` (`calc(18 * var(--drp-rem))`, ~5-6 items visible at every scale); in datetime mode the calendar is still taller so the floor stays invisible. Demoed in the new "Time Picker — Scaling" and "Datetime Picker — Scaling" cards on `examples-sizes.html`.
- **Roll item digits center horizontally.** The cell already had `justify-content: center`, but the `.__rolling-item-text` wrapper is `width: 100%` (for month-name ellipsis), so the short digit labels fell back to left-aligned text. Time-roll text now gets `text-align: center` (scoped to time rolls only, so month names keep their ellipsis layout).

### Fixed — Clock face dogfooding

- **Number ring positioning broken at non-default `--drp-rem`.** The renderer was reading `--drp-clock-radius-*` via `getComputedStyle.getPropertyValue`, which returns the literal `calc(...)` token sequence for unregistered custom properties — `parseFloat` then returned `NaN` and the code fell through to a hard-coded fallback (110/75) that only happened to match the actual radius at the default scale. Switched to a temp-ruler measurement, then to `sizePx × known-ratio` when the ruler returns `0` (initial render before layout has run, which is most of the time for inline pickers).
- **Hand length wrong at non-default `--drp-rem`.** Hand height was driven by an inline `--drp-clock-hand-length: var(--drp-clock-radius-X)` (var inside var via inline style), which turned out to be unreliable across browsers — the fallback to `--drp-clock-radius-outer` was leaking through at scaled sizes, making the hand too long for the inner ring. Replaced with three modifier classes (`__clock-hand--outer` / `--inner` / `--minute`) so each ring's radius resolves once in CSS with no JS indirection.
- **`hour-cycle="h12"` clicks were a no-op (clock).** The renderer emitted `data-hour-12` but the click router read `el.dataset.hour12` — per the DOMStringMap rule, a hyphen-before-digit isn't consumed, so `hour-12` stays `hour-12` in the dataset. Renamed to `data-hour12` (and the clock equivalent `data-clock-hour12`) so they camelCase cleanly.
- **Clock face overflowed narrow containers.** Face was `width: var(--drp-clock-size)` (fixed 280px) and would clip outside the popover on mobile-width viewports or stacked datetime mode. Capped via `width: min(var(--drp-clock-size), 100%)` + `aspect-ratio: 1`, and refactored all internal dial dimensions (`--drp-clock-radius-*`, `--drp-clock-number-size*`) from rem multipliers to percentages of the face. Whole dial now shrinks coherently — radii, numbers, hand, hover preview, rim — when the container forces a smaller width.

### Fixed — Responsive layout (calendar + actions)

Surfaced while dogfooding the new datetime+clock combos on narrow viewports; the fixes apply to every mode (date / time / datetime).

- **Calendar columns now shrink to fit narrow containers.** The weekdays grid and the day-cells grid both used `grid-template-columns: repeat(7, 1fr)`, which respects min-content per column — at scale-lg or in a tight popover the weekday labels' min-content (e.g. "WED" at the active font + padding) pushed the grid past the container and the rightmost columns got clipped or shoved off-screen. Switched both to `repeat(7, minmax(0, 1fr))` and added `overflow:hidden; text-overflow:ellipsis; white-space:nowrap` on the weekday labels so they truncate when columns are narrower than the label.
- **Action button row now wraps.** `.drp__actions` was a non-wrapping flex row; with 4 buttons (Today, Now, Clear, Apply) at scale-lg or on a narrow popover the row overflowed past the picker edge. Added `flex-wrap: wrap` so buttons spill to a second row when they can't fit.

### Fixed — Positioning, hover-preview, base-* reads

- **Other-month days were barely visible during hover-preview / invalid-range highlight.** The `--other-month` cells get `opacity: 0.5` so the previous/next month tail of the grid reads as visually subordinate. The introduction of `--hover-preview` / `--hover-preview-invalid` (and the older `--invalid-range*` classes) added range-style highlights at low alpha (e.g. 18% hover-preview), but those classes weren't in the opacity-reset selector list — so the 50% dim multiplied the 18% bg down to ~9% effective alpha and the highlighted tail vanished, especially on softer themes (light pink, muted accent). The reset selector now covers all five preview / invalid-range modifier classes alongside the committed `--in-range` / `--range-start` / `--range-end` / `--drag-preview` it already handled. Other-month text stays muted (separate color rule) so the "next/prev month" signal is preserved.
- **Calendar positioned to the side of its input when an ancestor used `container-type` (or `contain:`).** Floating UI's default `getOffsetParent` walks up to a `container-type: inline-size` ancestor (per spec it establishes a containing block for fixed-positioned descendants), but in some shadow-DOM layouts the browser does *not* actually anchor the fixed calendar there, leaving Floating UI's coordinates offset by the wrapper's viewport-x. The library now installs a custom `getOffsetParent` (via Floating UI's `platform` override) that only walks up through properties the browser reliably honors for fixed positioning (`transform`, `perspective`, `filter`, `backdrop-filter`, qualifying `will-change`), ignoring `container-type` and `contain`. Most visible in apps built on pure-admin's `.pa-layout__main` wrapper. Same fix applied to day-cell tooltips.
- **Stray `var(--base-font-family)` read in `src/css/base.css`** removed from two `font-family:` rules. The component-local `--drp-font-family` is already defined on `:host` in `variables.css` with the same `--base-font-family` chain in its fallback, so reading it again at the use site was redundant and violated the "no `--base-*` outside `:host`" rule from the cross-component guidelines.

### Internal

- **Custom `getOffsetParent` helper + drift detector** in `src/date-picker-ui.ts` — `getFixedPositionOffsetParent`, `findDriftCulprit`, `listContainingBlockProps`, `verifyPanelLanded`. The drift detector measures `calendarRect.x - input.x` (and y) after every position pass and warns once per picker when |drift| ≥ 1px.
- **Manifest updated** — `component-variables.manifest.json` now lists `--base-active-bg`, `--base-elevated-bg`, `--base-inverse-bg` as consumed base variables, with updated descriptions for `--base-hover-bg`, `--base-dropdown-bg`, and `--base-tooltip-bg` to reflect the new cascade roles.
- **Manifest backfill — 81 component variables added.** `component-variables.manifest.json` was 81 entries behind `variables.css` — every `--drp-*` token added during the rc cycle (time picker, clock, wheel, compact, modal, message families) was declared on `:host` but never registered. Backfilled into seven new categories (`modal`, `time-picker`, `datetime`, `clock`, `wheel`, `compact`, `message`) plus extensions to existing `day` and `z-index` groups. The manifest now matches `:host` exactly: 292 entries on both sides, zero drift in either direction. Closes the C-BV-6 ("manifest matches code") check from the cross-component guidelines.
- **CSS file naming normalized** — every partial under `src/css/` dropped its leading underscore (`_variables.css` → `variables.css`, `_base.css` → `base.css`, etc.). The underscore signaled a SASS partial, which these files aren't; the new naming matches the cross-component guidelines. The two consumer-facing `package.json` exports (`./css/variables`, `./css/base`) preserve their public names and point at the renamed files. No public API change; consumers who imported the files by the underscore-prefixed path directly via `./src/css/*` need to update their import paths.
- **Build-script ordering fixed so type declarations actually ship.** The `build` script was `clean:dist && tsc && vite build` — tsc emitted `dist/**/*.d.ts` first, then vite's `emptyOutDir: true` (lib-mode default) wiped them. Reversed to `clean:dist && vite build && tsc` so the `dist/*.d.ts` declarations (the `package.json` `types` target) survive the build. This is the first version that actually ships its declared `types: "./dist/index.d.ts"` entry — earlier published tarballs went out without it.
- **Playwright e2e: clock fixture** — new `e2e/fixtures.ts` re-exports `test` with `page.clock.setFixedTime(new Date('2026-05-22T10:00:00'))` baked into every spec's `page` fixture, so date-dependent assertions (today-marker, `t`-key jump-to-today, Today button, `--today` class) pass on any host clock. All 27 spec files updated to import from `./fixtures` instead of `@playwright/test`.

### Notes

- **`var(--drp-X)` reads in feature files intentionally have no fallback.** The cross-component guideline's check (C-BV-2) says every `var()` should have a fallback, but the same guideline's canonical example shows `background: var(--wp-control-bg)` with no fallback at the use site. The reason: every `--drp-X` is declared on `:host` in `variables.css` with its own `--base-*` chain and `light-dark()` fallback — so the failure mode the check protects against ("loading the component without theme-designer") can't apply at the feature-file read. Adding ~600 literal fallbacks to mirror the `:host` defaults would make the code more verbose than the canonical example, and would create a duplicate source of truth. We follow the canonical example here. Other KeenMate libraries are expected to follow the same pattern.
- **No `:host { color-scheme }` declaration.** The picker deliberately does NOT declare `color-scheme` on `:host`. That declaration would override whatever the consumer's app declared on `<html>` / `<body>`, breaking dark-themed apps that signal their intent via `body { color-scheme: dark }`. `color-scheme` now inherits naturally from the consumer's page. (See the comment block at the top of `src/css/variables.css` for the full rationale.)

### Out of scope for the rc (warnings or documented limitations)

- Time/datetime + `selection-mode="range"` or `"multiple"` — falls back to single, warning logged once.
- `picker-mode="datetime"` + `month-layout="grid"` — forces horizontal, warning logged once (the grid wants 100% width and the time roll can't share the row).
- Input mask for time tokens — typing into the input field still triggers the date mask only. On reopen, the committed H/M/S survive because `updateCalendarFromInput` no-ops in time/datetime modes (the picker's `selectedDate` is authoritative).
- Per-hour disabling — `disabledDates` still disables whole days only.
- Keyboard navigation in time mode — arrow keys are short-circuited; selecting from the rolls is click-only. Escape closes.
- `min-time` / `max-time` constraint attributes — deferred.
- **Drag-the-hand interaction (clock).** Click-only at the rc. Reusing the existing range-mode drag machinery cleanly is a follow-up.
- **Seconds on the clock face.** Hard limitation — set `time-display="rolls"`, `"wheel"`, or `"compact"` to pick seconds.
- **Keyboard navigation on the clock face.** Arrow keys are not wired; Material's own picker also skips this. Tab between input and Apply still works.
- **Animation between hours and minutes steps (clock).** Instant swap at the rc.
- **Touch/pointer momentum on the wheel.** Native scroll-snap handles touch fine on iOS / Android browsers; desktop mouse-wheel works too. No custom inertia layer.
- **Keyboard navigation on the wheel.** Page/Up/Down would be a natural fit; deferred so the wheel ships small.
- **Numeric keypad on mobile for the compact pill.** Web platform doesn't expose a way to ask for the numeric keypad on a contentEditable; using `<input type="number">` would lose the styling parity. Compact remains text-input at the rc.

## [1.13.0] - 2026-05-22

### Added — Hover preview for half-selected range mode

- After the first click sets a start date in range mode, hovering over candidate end dates now paints the would-be range live with `--hover-preview` (or `--hover-preview-invalid` when the click would be rejected). Behavior is mode-aware per `disabled-dates-handling` so the preview is *honest* about what a commit would produce:
  - `allow` / `individual` — full range painted; disabled days keep their disabled overlay layered on top.
  - `prevent` — `--hover-preview-invalid` when the range would cross a disabled gap (telegraphs the rejection).
  - `block` — preview snaps backward to the last enabled day before the gap (teaches the snap behavior in advance).
  - `split` — disabled days stay bare so the visual gaps communicate the upcoming sub-range split.
  - Auto-swap when hovering before the committed start: preview paints (hovered)..(start) so the user can grow the range in either direction.
- Cleanup wired on commit, mouseleave, drag-start, hide, and destroy. The committed start day keeps its `--range-start` solid styling — `updateHoverPreview()` skips it so the cascade doesn't override the solid accent background with a translucent one (which would leave the on-accent text visually mismatched).
- New CSS hooks: `--drp-day-hover-preview-bg-opacity: 0.18` and `--drp-day-hover-preview-invalid-bg-opacity: 0.18`. The classes themselves derive their colors from `--drp-day-range-bg` and `--drp-day-drag-invalid-bg` via `color-mix`. 10 specs in `e2e/hover-preview.spec.ts`.

### Added — Other features

- **Weekend CSS hooks on day cells**: `.drp-date-picker__day--weekend` modifier on Saturday/Sunday, plus `data-weekday="0..6"` (matching `Date.prototype.getDay()`) on every cell. No default styling shipped — pure theming surface. `[data-weekday="5"]` for Friday-only treatment, `--weekend` for the standard Sat/Sun pair.
- **HTML attribute `disabled-dates`** — comma-separated ISO dates as a declarative alternative to the `disabledDates` property (e.g., `disabled-dates="2026-06-13, 2026-06-14, 2026-12-25"`). Whitespace tolerated; invalid entries silently dropped. The property still wins if both paths are populated (consistent with the other complex-data options' escape-hatch semantics).
- **HTML attributes for the `specialDates` member-mapping family**: `date-member`, `badge-text-member`, `badge-class-member`, `day-class-member`, `badge-tooltip-member`, `day-tooltip-member`, `is-disabled-member`. Brings the seven `*Member` props to attribute parity. Same property-wins precedence as `disabled-dates`.
- **Property setters for `customStrings` and `monthNames`** on the web component. Previously only reachable via `picker.updateOptions(...)` (which leaked the internal `picker` instance) or the dedicated `setMonthNames()` method. Both now work like the other ~35 property setters: `el.customStrings = { today: 'Jump' }` or `el.monthNames = ['01','02',...]`. `setMonthNames()` kept as a deprecated alias that forwards to the new setter.
- **`displayFormatMask` is now also used as the input placeholder** when no explicit `placeholder` is set. Explicit `placeholder=` still wins. Closes the loop on the option's documented purpose: localized format hint (`tt.mm.jjjj`, `dd.mm.rrrr`, `dd/mm/aaaa`) that consumers want shown to users in their language.
- **Compact `-` accepted in range typing mode** — `2026-06-10-2026-06-15` normalizes to `2026-06-10 - 2026-06-15`. Position-based fallback (anything past `maxLength` is the end side, with leading dashes/spaces stripped) so paste-style compact dashes Just Work alongside the new spaced separator.
- **Playwright e2e harness** with 172 specs covering selection, triggers, multi-month, keyboard, input behavior, date restrictions, disabled-handling, visual states, positioning, locale, theming, callbacks, tooltips, and the hover preview. Run with `npm run test:e2e` or `make test-e2e`.

### Changed

- **Range typing separator: `" to "` → `" - "`**. The auto-injected separator after a complete start date now matches the committed range format (`"YYYY-MM-DD - YYYY-MM-DD"`), and the keydown whitelist allows `-` and space instead of the English-only letters `t`/`o`. The old `" to "` was unusable in non-English locales anyway. Migration: anyone relying on literal `to` typing needs to switch to `-`.
- **`setMonthNames(arr)` deprecated** — use the `monthNames` property setter. The method now forwards to the setter; behavior is unchanged.
- **CLAUDE.md "Size System" section pruned** to reflect reality. The `spacing` / `font-size` / `cell-size` attributes and `.drp-spacing-*` / `.drp-font-*` / `.drp-cell-*` classes documented previously never existed in the code. Only `input-size` is an attribute; calendar sizing is theming-only via the `--drp-spacing-*` and `--drp-font-size-*` CSS tokens, with `--drp-rem` (default `10px`) as the global rescale knob (every size token is `calc(N * var(--drp-rem))`).
- **API.md events section** got a clarifying note: there are no separate `apply` or `cancel` events. The Apply button commits and dispatches `change`; Escape with an uncommitted selection silently restores the previous input value and fires nothing.

### Fixed

- **`custom-action` event was double-dispatched** on the web component. The picker's internal dispatcher already crosses the shadow boundary via `{ bubbles: true, composed: true }`; the manual re-emit in `web-component.ts` was redundant and outside listeners saw every event twice.
- **`disabled` setter only flagged the input element** — it didn't suppress programmatic `show()`. The picker could still be opened by `picker.show()` or any event path bypassing the browser's pointer-events block. `show()` now early-returns when `picker.input?.disabled` is true.
- **`actionButtons` setter required `customElements.whenDefined()`**. Properties assigned to a not-yet-upgraded element used to become own-properties that shadowed the class accessors forever. Added `_liftPreUpgradeProperties()` in `connectedCallback`: walks the prototype chain for `set` descriptors and re-routes any matching own-properties through their accessors. Fixes the issue for all 35+ property setters, not just `actionButtons` — consumers can now drop `whenDefined` calls before setting complex data.
- **Range-start day's font color was nearly invisible during hover-preview**. The new `--hover-preview` class (declared later in the cascade than `--range-start`) was overriding the solid accent background with a translucent one, leaving the white on-accent text visually mismatched. `updateHoverPreview()` now skips the committed start day so the cascade doesn't get crossed.
- **Horizontal scrollbar appeared on the months area when hovering a badge cell on the rightmost column**. The badge cell's `transform: scale(1.05)` hover effect pushed ~1–2px past the right edge; combined with the CSS-spec coercion (`overflow-y: auto` implicitly making `overflow-x` `auto`), that was enough to trip a scrollbar. **Fix:** `padding-inline: 4px` on the months container — gives breathing room for both the badge scale AND the focused-day outline (4px extent: 2px offset + 2px width), so neither overflows.
- **`'block' mode disabled-dates-handling`** — added a clarifying source comment above the `block` branch in `validateRangeAsync()`. Not a behavior change: `block` always meant "Yes, but shorter" (snap end to the last enabled day before the first disabled gap). The comment now documents the contract so the next reader doesn't mistake it for `prevent` (rejects) or `split` (returns sub-ranges with disabled days excluded from the middle).

## [1.12.0] - 2026-05-02 - PUBLISHED

### Added — Modal positioning mode

- **`positioning-mode="modal"`** — new third value for `positioningMode` alongside `floating` and `inline`. Renders the calendar as a centered overlay with a semi-transparent backdrop scrim instead of anchoring to the input. Solves the small-screen overflow problem: multi-month horizontal layouts that horizontally scrolled off-screen in floating mode now fit. Closes via backdrop click, Escape, Apply (range mode), or `autoClose='selection'`. Body scroll is locked while open (reference-counted so multiple modal pickers don't fight over `document.body.style.overflow`). The input is `blur()`-ed when the modal opens (suppresses the mobile soft keyboard) and re-focused on close. Demo in `examples-buttons.html` section 1b.

- **Per-tier modal width** (CSS variables, aligned with the `_base.css` 480 / 768 / 1200 breakpoint set):
  - `--drp-modal-width-xs` (≤ 480px) — fills viewport minus gap (~95vw)
  - `--drp-modal-width-sm` (481–768px) — fills viewport minus gap
  - `--drp-modal-width-md` (769–1200px) — `900px` (room for 2-month layouts)
  - `--drp-modal-width-lg` (≥ 1201px) — `1100px` (room for 3-month layouts and 2×3 grids as configured)

  Plus shared hooks: `--drp-modal-gap` (16px default), `--drp-modal-backdrop-bg`, `--drp-modal-transition`, `--drp-z-index-modal`, `--drp-z-index-modal-backdrop`. Override per-instance via the host element to retheme.

- **Responsive inner-content tiers (container-query driven)** — the modal scales not just its outer width but how many months it shows side-by-side, based on the modal's *actual* width rather than the viewport:

  | Modal width | Behavior |
  |-------------|----------|
  | ≤ 600px | 1 visible month — sibling columns hidden via `display: none`. Hidden columns still update in lockstep through the existing collision-resolve logic, so range selection across more months still works; the user navigates time linearly with prev/next. |
  | 601–900px | 2 columns. Flex-layout pickers hide months 3+; grid-layout pickers keep all configured months visible and just wrap into more rows. |
  | 901–1200px | 3 columns, same flex/grid distinction. |
  | > 1200px | Configured layout as-is. |

  All driven by `@container drp-modal (...)` rules in `_modal.css` — no JS state changes, no rebuild on resize.

- **Auto-engage modal at small viewports** — two new web component attributes that flip `positioning-mode` from the configured value to `modal` and back as the viewport crosses thresholds:
  - `mobile-modal-breakpoint="640px"` — viewport width threshold
  - `mobile-modal-min-height="500px"` — viewport height threshold

  Either attribute alone works; both together OR. Implemented with `matchMedia` listeners; only auto-engages when the configured mode is `floating` (pickers explicitly set to `inline` or `modal` are left alone). Uses the existing reactive `positioning-mode` rebuild path, so selection survives the transition (input value persists across rebuild and is re-parsed). Demo in `examples-buttons.html` section 1b.

### Added — Other features

- **`showSummary` option (web component attribute: `show-summary`)** — boolean flag to omit the range-mode selection summary block entirely. Default `true` (current behavior). Set to `false` (or `show-summary="false"`) when you want a clean range picker without the days/nights count line — previously the only workaround was `formatSummaryCallback = () => ''`, which still rendered an empty `<div>` with margin and border-top, causing a small layout jump. Structural option (toggling at runtime triggers a rebuild, since the `<div>` needs to be added/removed from DOM). Demo in `examples-buttons.html` section 1.

### Changed — Layout architecture

- **Flex-column scroll layout for floating + modal pickers** (lives in `_base.css` under `.drp-date-picker:not(.drp-date-picker--inline)`). Previously the entire picker was one big `overflow: auto` block; tall content (multi-month grids, 6-row months, etc.) caused the action bar to scroll out of view in floating mode and made days bleed visually behind the action bar in modal mode. Now:
  - Calendar is `display: flex; flex-direction: column; overflow: hidden`
  - Months area is the only scrollable region (`overflow-y: auto; flex: 1; min-height: 0`)
  - Header / unified-header / summary / action bar all `flex-shrink: 0` — pinned at top/bottom
  - The Floating UI `size` middleware no longer forces inline `overflow-y: auto` on the calendar; `_base.css` handles it via the flex layout

  Side benefit: the action bar (`Today` / `Clear` / `Apply`) is always visible regardless of how tall the multi-month content is.

- **Sticky per-month headers** — the per-month header (month name + prev/next, or static label in unified mode) is now `position: sticky; top: 0` within the scrolling months area. Single-row multi-month layouts get a continuous header strip; grid layouts stack-stick on each row as it scrolls past.

- **Always render 6 weeks per month** — the day grid now always renders exactly 42 cells (6 weeks × 7 days), regardless of whether the month fits in 5 or 6 weeks. Previously, 5-week months left empty space at the bottom when laid out next to 6-week months in a grid (rows equalize to the tallest item), creating visible gaps. This is also the standard convention in most date pickers (Google, Apple, Bootstrap datepicker) — clicking through months no longer makes the calendar jump in size. Side effect: single-month inline pickers now show one extra row of dimmed `--other-month` days; if that's unwelcome, scope the change to non-inline pickers only (revert at `date-picker-rendering.ts` line 327 — change `42` back to the previous `Math.ceil(...)` formula but only when `positioningMode !== 'inline'`).

### Fixed

- **Input on a non-focused window required two clicks to open the picker.** When the browser window had lost focus, the first click on the input was consumed by the OS/browser solely to refocus the window — the synthesized `mousedown` and `click` events were suppressed and never reached our listeners. Pointer events sit at a lower level and survive that suppression. Added a `pointerdown` listener on the input alongside the existing `focus` / `mousedown` / `click` handlers. `show()` is idempotent so doubled firings on the normal-click path are harmless.

- **Range mode crashed on `show()` with a partial-range input value when `visible-months-count >= 3`.** `Cannot read properties of undefined (reading 'year')` at `parseAndUpdateSingleDate`. The function built `displayMonths` with at most 2 entries but then iterated `visibleMonthsCount` times — for the 2×3 grid (6 months) or any 3+-month range picker, indices 2+ were `undefined`. **Fix:** build `displayMonths` and `monthDates` with all `visibleMonthsCount` slots upfront, mirroring how single-mode does it. Pre-existing bug; not introduced by the modal work.

- **Click on the input after scroll-close still didn't always reopen the calendar.** v1.11.0 added a `mousedown` listener to handle the "input still focused, calendar got closed" case (since `focus` doesn't re-fire when focus didn't change), but in some pointer/touch sequences and accessibility scenarios `mousedown` alone wasn't enough. Added an early-return guard at the top of `show()` so repeated calls during the same open are no-ops (also stops the silent `cleanupAutoUpdate` leak that occurred when `focus` and `mousedown` both fired on the same click and each re-registered Floating UI's `autoUpdate`); wired both `mousedown` *and* `click` on the input. Three handlers (`focus` + `mousedown` + `click` + later `pointerdown`) all calling `show()` is fine because the `show()` guard makes doubled calls cheap no-ops.

- **Floating UI grid-layout collapse** — `.drp-date-picker__months--grid` had `width: 100%` + `grid-template-columns: repeat(N, minmax(0, 1fr))` from `_base.css`. Inside an auto-sized parent (modal `width: max-content`, or anything with intrinsic sizing), the `minmax(0, ...)` columns let the grid collapse to 0, which made the modal snap back to its `min-width: 280px` floor — looking like a single-month picker at any viewport. **Fix in modal mode:** override grid to `width: auto` + `grid-template-columns: repeat(N, minmax(var(--drp-month-min-width), 1fr))` so columns honor the per-month floor and the grid actually expands.

### Fixed — Examples

- **Code-block styling regression introduced in v1.10.1** — `examples-shared.css` was refactored to scope the dark-background / `white-space: pre` / monospace rules to `.code-block pre` only, and the syntax-highlight span colors (`.keyword`, `.string`, `.comment`, `.function`, `.property`) were dropped entirely. Pages that put `<code>` directly inside `.code-block` (without a `<pre>` wrapper) — `examples-buttons.html` is the most affected, with 14 of 15 code blocks shaped that way — lost all formatting and rendered as flowing plain text. Restored the box styling on `.code-block` itself so it works for both shapes, reset the inner `<pre>` to a transparent zero-margin pass-through to avoid double-padding on pages that do wrap, and re-added the syntax-highlight span colors (scoped to `.code-block` to avoid clashing with anyone else's `.string` / `.function` / etc.). No HTML changes needed; one CSS edit fixes every affected page.

- **`examples-custom-rendering.html` "Hotel Booking with Prices" demo** rendered prices inline next to day numbers instead of stacked below them. The styles for `.custom-day-content` and `.price-tag` lived in the page's `<style>` block, but the picker renders inside Shadow DOM which is style-isolated — page-level CSS doesn't penetrate. **Fix:** added a `customStylesCallback` on the affected picker that injects those styles into the shadow root.

## [1.11.0] - 2026-05-01 - PUBLISHED

### Documentation — Working with Dates Across Timezones

- Added a prominent **⚠️ Working with Dates Across Timezones** section to `README.md` (above Advanced Features). Covers: how the picker represents dates (local-midnight `Date` objects, no UTC anywhere), the `toISOString()` trap and why it shifts dates by ±1 day, the `toLocalISO()` helper pattern for picker callbacks, a server/client transmission table, the `new Date("YYYY-MM-DD")` UTC-midnight gotcha, and a quick checklist. Includes worked examples for the Russia → LA round-trip case.
- Fixed three buggy `toISOString()` snippets in the existing README docs (`getDateMetadataCallback`, `beforeDateSelectCallback` server fetch, `beforeMonthChangedCallback` server fetch) — they were teaching users the same UTC-shift bug we just fixed in the example pages. Each snippet now uses `toLocalISO()` with a comment pointing back to the timezone section.

### Fixed (examples — UTC vs local date in `getDateMetadataCallback` lookups)

- **Badges in `examples-badges-tooltips.html` rendered one day late in any timezone east of UTC** (e.g., CEST). The lookup keys were built from local date components via `dayOffset()`, but `getDateMetadataCallback` used `date.toISOString().split('T')[0]` to derive the key — which converts to UTC. For a user in UTC+2, local **April 30 00:00** is UTC **April 29 22:00**, so the metadata callback queried `"2026-04-29"` and missed; meanwhile querying May 1 returned April 30's value. The icon ended up on May 1 while the tooltip (which uses `data.dateString`, already local) correctly fired on April 30. Most visible in *Method 3: Advanced HTML Tooltips → Event Details Tooltips*.

  **Fix:** added a `toLocalISO(date)` helper to the example scripts and replaced **every** `toISOString().split('T')[0]` callsite — both in live code (~30 callsites across `examples-events.html`, `examples-badges-tooltips.html`, `examples-custom-rendering.html`) and in the documentation `<pre><code>` blocks (5 more) so the docs don't keep teaching the bug. The picker core itself was unaffected; only example code that did its own `Date → string` formatting was wrong.

### Examples — anchored to today (won't go stale next year)

- All example data that was previously hardcoded to 2025/2024 dates is now built relative to today via `dayOffset(N)` / `monthFirstISO()` / `yearFirstISO()` helpers in each `<script>` block:
  - `examples-badges-tooltips.html` — 8 date arrays/maps (specialDates × 4, bookedRanges, bookingInfo, eventInfo, priceData)
  - `examples-basic.html` — `disabledDatesDemo`, `inlineHolidays`, plus 6 HTML pickers (`prefilled-single`, `prefilled-range`, `prefilled-disabled`, `range-limits-demo`, `year-limit-demo`, `q4-demo`) — values + min-date + max-date set via JS at load time
  - `examples-custom-rendering.html` — `prices`, `events`, `cloudyDates`, `bookingData`; all 6 demo pickers' `min-date`/`max-date` constrained to the current month via JS
  - `examples-api-methods.html` — `btn-set-single` and `btn-set-range` button handlers
  - `examples-logging.html` — `drag-debug` picker's pre-filled value
- Labels updated where they referenced specific years ("Only November 2025" → "Only the current month"; "Limited to 2025 Only" → "Limited to Current Year Only"; "Q4 Business Planning (Oct-Dec 2024)" → "Oct-Dec, current year") so the demo descriptions stay truthful.
- `examples-javascript-instantiation.html` — fixed two stale `src/scss/main.scss` imports that referenced a path which never existed in the TS rewrite. Now imports `src/css/main.css`.

### Fixed (pre-existing — calendar opens off-screen below input)

- **Calendar opened below the input even when the input had no room below it (e.g., the 2×3 grid layout near the bottom of the viewport).** Floating UI's `flip()` should have flipped the calendar above, but didn't. Two issues combined:
  1. The author cached the resolved placement (`lockedPlacement`) after the first `computePosition` and removed `flip()` from the middleware on subsequent calls — to prevent "jitter" during `autoUpdate`. But if the first compute happened before the calendar's layout flushed (height ≈ 0), `flip()` wrongly concluded the calendar fit below, locked there, and the cache stuck for the rest of the session.
  2. No `size` middleware, so even when flipping worked, a calendar taller than the viewport (the 2×3 grid is ~900 px) would extend off-screen in either direction.

  **Fix:** dropped the placement cache — `flip({ padding: 8 })` runs on every `position()` call now, so the calendar repositions correctly across the lifecycle. Added Floating UI's `size` middleware to cap the calendar's `max-height` to the available viewport space and turn on internal scrolling when it doesn't fit. The `lockedPlacement` field on the picker class is removed.

  Pre-existing — the cache predates this refactor. Bundle: +1.4 kB UMD (the `size` middleware import).

### Fixed (pre-existing — input click after auto-close)

- **Clicking the input after scroll-close did nothing** until the user clicked elsewhere first. With `calendarOpenTrigger: 'focus'` (the default), `show()` was wired only to the `focus` event. After `closeOnScroll` closed the calendar, the input still had focus, so clicking it again fired no focus event and the calendar stayed closed. **Fix:** added a `mousedown` listener that re-opens the calendar if it's closed and the input is already focused. Pre-existing — predates this refactor.

### Fixed (pre-existing — keyboard navigation scope)

- **Arrow keys fired on every picker on the page simultaneously**, causing focused-day indicators to jump in lockstep across multiple inline pickers and (where the page had room) the page to scroll. Pre-existing since commit `2c57170a` (Nov 6, 2025). The keydown listener lives on `document` and every inline picker set `isCalendarActive = true` at init, so the per-picker `if (!this.isCalendarActive) return` guard was always false for all of them at once.

  **Fix:** new `picker.setCalendarActive()` method broadcasts a `drp-picker-activated` custom event when a picker becomes active. Other pickers listen for it and set their own `isCalendarActive = false`. Inline pickers no longer auto-activate at init — clicking, focusing, or programmatically `show()`-ing a picker activates it and deactivates the others.

  Behavior change: on a page with multiple inline pickers, the user now needs to click any cell or button in a picker once before arrow keys take effect. (Previously arrow keys "worked" but operated on every picker at once, which wasn't useful.) Floating-mode pickers are unaffected — they activate on `show()`.

### Added (Phase 4 — public API)

- **`picker.updateOptions(partial)`** on `DateRangePicker`. Merges a partial `DatePickerOptions` into the live picker, refreshes derived state (locale strings, format info, normalized min/max/disabled/special date sets), and re-renders — **without** destroying selection, focus, scroll, or drag state. Returns `true` when fully applied. Returns `false` for genuinely structural changes (`positioningMode`, `selectionMode`, `visibleMonthsCount`, `monthLayout`, `gridRows`, `gridColumns`, `unifiedNavigation`, `unifiedNavigationAnchorIndex`, `calendarOpenTrigger`) so callers can fall back to a full reinit.
- **`Tooltip` class** exported from `src/tooltip.ts` — self-contained Floating-UI tooltip with hover-delay lifecycle, autoUpdate cleanup, and `destroy()`. Replaces the inline action-button tooltip code that previously lived in `date-picker.ts`.

### Behavior changes (no public API breaks)

- **Attribute changes no longer destroy the picker** for non-structural attributes. Toggling `min-date`, `max-date`, `locale`, `display-format-mask`, `disabled-dates-handling`, `show-today-button`, `show-clear-button`, `show-apply-button`, `auto-close`, `close-on-scroll`, `rolling-year-range`, `rolling-month-range`, `highlight-disabled-in-range`, `show-debug-info`, `disabled-weekdays`, `week-start-day`, `initial-date`, or `calendar-placement` now goes through `updateOptions` and preserves selection state. Reactive frameworks toggling these attributes per render no longer wipe the user's selection on every cycle.
- **Callback-property assignment routes through `updateOptions`** — setting `getDateMetadataCallback`, `badgeTooltipCallback`, `dayTooltipCallback`, `renderDayCallback`, `renderDayContentCallback`, `beforeDateSelectCallback`, `beforeMonthChangedCallback`, `formatSummaryCallback`, `getUnifiedHeaderCallback`, or `getMonthHeaderCallback` no longer rebuilds the picker. (`customStylesCallback` continues to require a full reinit because it injects a `<style>` tag into shadow DOM.)
- **Complex-data setters route through `updateOptions`** — `specialDates`, `disabledDates`, `actionButtons`, and the seven member-mapping properties (`dateMember`, `badgeTextMember`, `badgeClassMember`, `dayClassMember`, `badgeTooltipMember`, `dayTooltipMember`, `isDisabledMember`) update in place. Previously each triggered an immediate destroy + reinit on every assignment.
- **`initializeDateRestrictions` is now idempotent** — clears `normalizedDisabledDates` / `normalizedSpecialDates` before rebuilding, so removing entries via `updateOptions` actually removes them. Also recomputes `normalizedMinDate` / `normalizedMaxDate` (rather than leaving stale values when those options are cleared).

### Internal (Phase 4)

- Single `ATTRIBUTE_TABLE` in `web-component.ts` is now the source of truth for all 29 picker-affecting attributes. Each entry maps `{ attr, key, parser }`. Drives `observedAttributes`, the initial parse in `initializePicker`, and live updates in `attributeChangedCallback`. Replaces the previous hand-coded ~70-line attribute → option block plus the parallel hand-listed `observedAttributes` array.
- Reusable attribute parsers extracted: `parseStringOrUndefined`, `parsePositiveIntOrUndefined`, `parseBoolPresence`, `parseTriStateBool`, `parseTriStateBoolDefaultTrue`, `parseEnum`, `parseDisabledWeekdays`, `parseWeekStartDay`. Adding a new attribute is now one table entry.

### Refactor (Phase 3 — Tooltip class)

- Three methods (`createActionButtonTooltip`, `positionActionButtonTooltip`, `destroyAllActionButtonTooltips`) plus their two state maps in `date-picker.ts` collapse into a single `Tooltip[]` field and a per-button `new Tooltip(target, text, { container })`. Each Tooltip instance owns its DOM element, hover-delay timers, and Floating UI autoUpdate cleanup; `destroy()` releases everything. Same pattern as multiselect 1.9.0's tooltip consolidation.

### Refactor (Phase 2 — internal dedup, behavior-preserving)

- **`moveFocusToDate(picker, target)`** — extracted the duplicated 40-line "walk monthDates → find column → query day cell → toggle `--focused` class" loop in `selectDay`. Single helper replaces the single-mode-adjusted-date and range-end-date blocks.
- **`changeMonth(picker, monthIndex, offset)`** — `prevMonth` and `nextMonth` (mirror images) collapsed into one async function. Public `prevMonth`/`nextMonth` exports kept as thin arrow-function wrappers for source compatibility. Collision-with-neighbour propagation uses the same `offset` direction.
- **Rolling-selector list rendering** — four near-identical render blocks (years/months × per-column/unified) collapsed into `renderRollingItems` + `renderRollingLists`. Both `renderRollingSelector` and `renderUnifiedRollingSelector` now build a small data array and delegate to the shared renderer; HTML output is byte-for-byte identical.
- **`commitInputValue(picker, value)`** — five sites (selectDay single/range/multiple, selectToday, drag-end) gated on `if (picker.input && !picker.requiresApplyButton())` are now a one-liner. `commitInputValue` is exported and reused from `date-picker-interaction.ts` so the gate lives in one place.
- **`formatInputValue(picker)`** — `apply()`'s mode-dispatch input formatting (range / single / multiple) extracted to a pure helper.
- **`commitSelection(picker)`** — three sites of `picker.renderCalendar(); picker.updateSummary();` go through one hook. Single seat for adding debounced events / bulk-op callbacks later.

Net: TS line count across the four affected files dropped by 73 lines (3256 → 3183, −2.2%) after factoring in ~52 lines of new helpers. UMD bundle: 173.72 kB → 172.02 kB (−1.7 kB). No behavior changes, no public API changes.

### Refactor (Phase 2 — CSS)

- **Per-component `*-border-color` hooks now actually do something** — `--drp-nav-border`, `--drp-rolling-border`, `--drp-summary-border`, `--drp-button-border` were defaulting to `var(--drp-border)` directly, ignoring their per-section `*-border-color` siblings. Rebuilt each shorthand from `var(--drp-border-width-base) solid var(--drp-{section}-border-color)` so overriding (e.g.) `--drp-nav-border-color: red;` actually changes the nav border. Defaults unchanged — the per-section `*-border-color` defaults to `--drp-border-color`. Same fix pattern as multiselect 1.9.0 §6.6.
- **Hardcoded `white` replaced** — `.drp-date-picker__day--invalid-range-start/end` had a hardcoded `color: white` bypassing theming. Added `--drp-day-invalid-range-bg` and `--drp-day-invalid-range-color` (defaulting to `--drp-message-error-border` and `--drp-text-color-on-accent` respectively); rule now references the variables. Theme designers can now adjust the invalid-range text/background.

### Fixed

- **Action-button tooltips never attached** — `attachActionButtonTooltips` queried `.drp-date-picker__action`, but rendered buttons use `.drp-date-picker__button`. The selector matched nothing, so tooltips on Today/Clear/Apply/custom buttons silently never appeared. Same flavor as the multiselect 1.9.0 selector bug.
- **Action-button tooltip ID churn** — tooltip IDs used `Date.now()-Math.random()`, regenerated on every render. Switched to a stable per-slot ID (`action-{index}`) stamped onto `data-tooltip-id`. Removes a class of race conditions where an in-flight `hideTooltip` timeout would try to clean up an ID the new render had already replaced.
- **`disabled` attribute triggered full picker rebuild** — `attributeChangedCallback` was missing `disabled` from its surgical-update exclusion list, so toggling `disabled` tore down the calendar and rebuilt it before applying the trivial input-state change. Selection state was lost on every toggle. Added to the exclusion list; the surgical handler immediately below already does the right thing.

### Changed

- **Removed seven `console.log` calls** from production hot paths (drag-end, click handler, `showMessage`, web-component `showMessage`). One genuinely useful `messageElement is null` diagnostic was converted to `uiLogger.warn` so it routes through `loglevel` and respects the configured log level.
- **Removed a `setTimeout` + `getComputedStyle` block in `show()`** that forced layout flush on every calendar open purely to log computed styles. The result was never used by anything but the log call.
- **Documented the HTML-trusted callback contract** — `renderDayCallback`, `renderDayContentCallback`, `formatSummaryCallback`, and `getUnifiedHeaderCallback` splice their string return values directly into `innerHTML`. Added `SECURITY:` JSDoc notes recommending callers sanitize untrusted data or return an `HTMLElement` instead.
- **Locked in `||` semantics in `validateRangeAsync`** — partial adjustment (`adjustedStart` set without `adjustedEnd`, or vice versa) is intentional; consumers fall back per-field. Added a comment so the intent isn't lost in future refactors.
- **`CLAUDE.md`** — rewrote the Architecture section to describe the actual TypeScript module split (`-rendering`, `-navigation`, `-interaction`, `-selection`, `-ui`, `-validation`, `-locales`). Removed stale references to `src/js/`, `src/scss/`, the `[data-date-picker]` auto-init, and the `Sass` build tool.

### Added

- **Selection Hover Text Color Variables**: New CSS variables for full color control on hover states of selected/range days
  - `--drp-day-selected-color-hover` — text color when hovering over a selected day (defaults to `--drp-day-selected-color`)
  - `--drp-day-range-color-hover` — text color when hovering over range start/end days (defaults to `--drp-day-range-color`)
  - Enables full color inversion on hover (e.g., black bg + white text → white bg + black text)
  - Backwards compatible — defaults match non-hover values so existing themes are unaffected
  - Updated `examples-theming.html` to demonstrate full black↔white inversion on selection hover

## [1.10.1] - 2026-01-22 - PUBLISHED

### Fixed

- **Message Alert Horizontal Margins**: Removed unwanted left/right external margins from standard alert messages (error, warning, info, success)
  - Changed `margin: 0 var(--drp-spacing-sm)` to `margin: 0` in `.drp-date-picker__message`
  - Messages now span the full width of the calendar popup without side gaps
  - Bottom margin preserved for proper vertical spacing

## [1.10.0] - 2026-01-22 - PUBLISHED

### Added

- **`custom-action` Event**: New unified event for custom action buttons in both action buttons and messages
  - Fires when any button with `data-action="custom"` is clicked
  - Event detail contains all `data-*` attributes (except `data-action`) as a camelCase key-value map
  - Works identically for action buttons and message buttons
  - Enables declarative custom buttons in `showMessage()` HTML that communicate back to JavaScript
  - Example usage:
    ```javascript
    picker.showMessage(`
      <button data-action="custom" data-start-date="2026-01-14" data-end-date="2026-01-17">
        Apply Jan 14 - Jan 17
      </button>
    `);

    picker.addEventListener('custom-action', (e) => {
      console.log(e.detail); // { startDate: '2026-01-14', endDate: '2026-01-17' }
      picker.selectedRanges = [{
        start: new Date(e.detail.startDate),
        end: new Date(e.detail.endDate)
      }];
      picker.hideMessage();
    });
    ```

- **`data-action="close-message"` Built-in Action**: Simple way to close messages from button clicks
  - Any button with `data-action="close-message"` inside a message will close the message when clicked
  - No JavaScript event listener required for basic close functionality

### Fixed

- **Custom Action Button Click Detection**: Fixed clicks on button child elements (like text nodes or inner spans) not triggering custom actions
  - Now uses `target.closest('[data-action="custom"]')` to properly detect button clicks

- **Selected Ranges Not Re-rendering**: Fixed bug where programmatically setting `selectedRanges` via the reactive setter would not clear invalid range state
  - Now properly clears `invalidRangeStart`, `invalidRangeEnd`, and `focusedDayIndex` when ranges are set

### Documentation

- **XSS Security Notice**: Added security warning to README about callbacks and methods that allow raw HTML injection
  - Lists all affected callbacks: `showMessage()`, `renderDayCallback`, `formatSummaryCallback`, etc.
  - Recommends sanitizing user-generated content before display

## [1.9.6] - 2026-01-21

### Added

- **Event Manager Architecture**: Introduced Pub/Sub event managers for cleaner, more maintainable event handling
  - **ScrollEventManager** (`src/modules/scroll-events/index.ts`):
    - Centralizes scroll event handling with single listener per source
    - Supports `window` and `container` scroll sources
    - Enables multiple subscribers without duplicate listeners
  - **ClickEventManager** (`src/modules/click-events/index.ts`):
    - Centralizes click event handling for inside/outside calendar detection
    - Supports `outsideClick` and `calendarClick` event types
    - Uses `composedPath()` for Shadow DOM compatibility
    - Tracks mousedown/mouseup to survive DOM rebuilds between events

### Fixed

- **Calendar Not Closing on Window Scroll**: Fixed critical bug where the floating calendar would not close when scrolling the page
  - Root cause: No window scroll listener was attached to close the calendar
  - Solution: ScrollEventManager now subscribes to window scroll and closes the calendar in floating mode
  - This was a regression that went unnoticed due to scattered event handling

### Changed

- **Event Handling Architecture**: Migrated from scattered `addEventListener` calls to centralized Pub/Sub pattern
  - Removed `clickOutsideHandler` property and manual listener management
  - Event subscriptions are now tracked and properly cleaned up in `destroy()`
  - Pattern follows web-grid's proven event manager architecture
  - Improves code maintainability and reduces potential for listener leaks

### Documentation

- **Unified Example Page Styling**: Refactored all example pages to use consistent shared CSS
  - New `examples-shared.css` with comprehensive base styles matching web-grid's demo page style
  - Fixed button text visibility (white text on white background) in examples-api-methods.html
  - Fixed code block styling - `<code>` inside `<pre>` and `.code-block` now properly inherits colors
  - Added `.copy-button` styling for code blocks with proper positioning
  - Standardized header styling with gradient cards across all example pages

## [1.9.5] - 2026-01-03

### Added

- **Package Export**: Added `component-variables.manifest.json` to package exports for theme-designer integration

## [1.9.4] - 2026-01-03

### Added

- **Disabled Day Background** - New `--drp-day-disabled-bg` CSS variable for disabled day cell backgrounds
  - References `var(--base-disabled-bg, transparent)` from theme-designer
  - Provides subtle background tint underneath the striped disabled pattern
  - Helps distinguish disabled dates when theme-designer is used

## [1.9.3] - 2025-12-28

### Changed

- **BREAKING: Variable Naming Consistency** - Aligned with theme-designer naming conventions:

  **background → bg:**
  | Old | New |
  |-----|-----|
  | `--drp-dropdown-background` | `--drp-dropdown-bg` |
  | `--drp-tooltip-background` | `--drp-tooltip-bg` |
  | `--drp-loading-overlay-background` | `--drp-loading-overlay-bg` |
  | `--drp-input-background` | `--drp-input-bg` |
  | `--drp-input-background-disabled` | `--drp-input-bg-disabled` |

  **Added -color suffix:**
  | Old | New |
  |-----|-----|
  | `--drp-text-on-accent` | `--drp-text-color-on-accent` |

## [1.9.2] - 2025-12-28

### Changed

- **BREAKING: Renamed `--drp-button-text-color` → `--drp-button-accent-text-color`**
  - Clarifies this is for text on accent backgrounds (Apply button)
  - New `--drp-button-color` is the base button text color

## [1.9.1] - 2025-12-28

### Added

- **Additional CSS Variables**:
  - `--drp-button-bg` - Action button background (default: transparent)
  - `--drp-button-color` - Action button text color (default: --drp-text-primary)
  - `--drp-day-border` - Day cell border
  - `--drp-day-drag-border` - Drag preview border (dashed)
  - `--drp-loading-spinner-size` (default: 40px)
  - `--drp-loading-spinner-border-width` (default: 4px)

### Fixed

- Summary/actions dividers now use `--drp-summary-border` variable instead of hardcoded pattern

## [1.9.0] - 2025-12-28

### Changed

- **BREAKING: Border Variables Aligned with Theme-Designer Spec**

  Input border variables now use full border strings (matching `--base-input-border` pattern) instead of color-only variables:

  | Old Variable | New Variable |
  |--------------|--------------|
  | `--drp-input-border-color` | `--drp-input-border` |
  | `--drp-input-border-color-hover` | `--drp-input-border-hover` |
  | `--drp-input-border-color-focus` | `--drp-input-border-focus` |

  **Migration:** If you were overriding `--drp-input-border-color: #999`, change to `--drp-input-border: 1px solid #999`

### Added

- **Generic Border Variable**: Added `--drp-border` as base full-border variable
  - References `--base-border` from theme-designer (new in theme-designer)
  - Fallback: `var(--drp-border-width-base) solid var(--drp-border-color)`

- **Full Border Variables for Component Elements**:
  - `--drp-nav-border`, `--drp-nav-border-hover-full` - Navigation buttons
  - `--drp-rolling-border` - Rolling selectors
  - `--drp-button-border`, `--drp-button-border-hover-full` - Action buttons
  - `--drp-summary-border` - Summary section

  All inherit from `--drp-border` by default, allowing unified border styling across the component.

- **Theme-Designer Integration**: Input borders now correctly reference:
  - `--base-input-border` (full border string like `1px solid #374151`)
  - `--base-input-border-hover`
  - `--base-input-border-focus`

## [1.8.1] - 2025-12-19

### Added

- **Border Radius Theme Integration**: Added `--drp-border-radius-sm/md/lg` CSS variables with theme-designer support
  - Variables reference `--base-border-radius-sm/md/lg` from theme-designer with fallback defaults
  - Pattern: `calc(var(--base-border-radius-md, 0.6) * var(--drp-rem))` (unitless multiplier × rem base)
  - `--drp-border-radius` alias points to `--drp-border-radius-md` for backward compatibility

- **Input Border Color Theme Integration**: Connected input border colors to theme-designer
  - `--drp-input-border-color` → `var(--base-input-border-color, ...)`
  - `--drp-input-border-color-hover` → `var(--base-input-border-color-hover, ...)`
  - `--drp-input-border-color-focus` → `var(--base-input-border-color-focus, ...)`

- **Input Size Heights Theme Integration** - Input height variables now reference `--base-input-size-*-height` from theme-designer
  - `--drp-input-size-xs-height`: `calc(var(--base-input-size-xs-height, 3.1) * var(--drp-rem))` (31px)
  - `--drp-input-size-sm-height`: `calc(var(--base-input-size-sm-height, 3.3) * var(--drp-rem))` (33px)
  - `--drp-input-size-md-height`: `calc(var(--base-input-size-md-height, 3.5) * var(--drp-rem))` (35px)
  - `--drp-input-size-lg-height`: `calc(var(--base-input-size-lg-height, 3.8) * var(--drp-rem))` (38px)
  - `--drp-input-size-xl-height`: `calc(var(--base-input-size-xl-height, 4.1) * var(--drp-rem))` (41px)
  - Ensures consistent input heights across all KeenMate components when using theme-designer

### Changed

- **BREAKING: SCSS to Pure CSS Migration** - Converted all styles from SCSS to pure CSS
  - Removed SCSS dependency entirely - no more `sass` package required
  - All CSS custom properties now defined in `_variables.css` with hardcoded fallback values
  - Styles now use native CSS `color-mix()` function for opacity calculations (replaces SCSS `color.mix()`)
  - Package exports changed: `./scss` → `./css`, `./scss/variables` → `./css/variables`
  - Import path updated: `@keenmate/web-daterangepicker/css` instead of `@keenmate/web-daterangepicker/scss`

- **Semantic Border Radius**: Applied industry-standard border-radius scale to components
  - **sm** (4px): Day cells, disabled overlay, tooltips - small/compact elements
  - **md** (6px): Input, buttons, nav buttons, month-year header - standard controls
  - **lg** (8px): Calendar container, rolling selectors, loading overlay - larger containers

### Fixed

- **Auto-Close Behavior Fixes**:
  - `requiresApplyButton()` no longer incorrectly defers selection when `show-apply-button="true"` with `auto-close="never"` - selection now commits immediately
  - Apply button now correctly closes the picker in `auto-close="never"` mode (never refers to auto-close on selection, not Apply button)
  - `clearSelection()` now properly clears all visual state including `focusedDayIndex` and drag preview state
  - Calendar now syncs with manually cleared input when reopened via `updateCalendarFromInput()` in `show()`
  - Partial input edit (removing end date portion) now correctly clears `selectedEndDate`

- **Apply Button with Custom Preset Buttons** - `apply()` now always updates input when dates are selected, not just when `pendingSelection` exists. Fixes custom preset buttons (like "Last Week") not committing to input on Apply click.

- **Badge Vertical Alignment** - Fixed badges aligning to top instead of center in calendar cells
  - Removed `height: 100%` from `.drp-date-picker__badge-cell` which caused flex alignment issues

### Removed

- `sass` devDependency - SCSS compiler no longer needed
- `src/scss/` folder - replaced by `src/css/`
- SCSS-specific features like `@use`, `@forward`, `#{interpolation}`, `$variables`

### Migration Guide

**For users importing source styles:**
```css
/* Before */
@import '@keenmate/web-daterangepicker/scss';
@import '@keenmate/web-daterangepicker/scss/variables';

/* After */
@import '@keenmate/web-daterangepicker/css';
@import '@keenmate/web-daterangepicker/css/variables';
```

**For users using the compiled CSS:**
No changes needed - `dist/style.css` works the same way.

**Browser Compatibility:**
The `color-mix()` function requires modern browsers (Chrome 111+, Firefox 113+, Safari 16.2+).
For older browser support, use the compiled `dist/style.css` which is processed by Vite.

## [1.7.0] - 2025-12-08

### Changed

- **Simplified Sizing System - Removed Scale Variables**: Removed the intermediate scale variable system (`--drp-font-scale`, `--drp-spacing-scale`, `--drp-cell-scale`) and associated modifier classes
  - **What was removed**:
    - SCSS variables: `$drp-density-xs` through `$drp-density-xl`
    - CSS modifier classes: `.drp-font-xs/sm/md/lg/xl`, `.drp-spacing-xs/sm/md/lg/xl`, `.drp-cell-xs/sm/md/lg/xl`
    - Responsive scaling classes: `.drp-responsive`
    - Legacy size classes: `.drp-date-picker--xs/sm/lg/xl`
    - Web component attributes: `spacing`, `font-size`, `cell-size`
    - Web component properties: `spacing`, `fontSize`, `cellSize`
  - **Why**: The `--drp-rem` base unit provides cleaner, more flexible scaling without intermediate multipliers
  - **New approach**: Set CSS variables directly on the `<web-daterangepicker>` element
    - Global scaling: `--drp-rem: 8px` (scales everything to 80%)
    - Fine-grained control: `--drp-spacing-xs: 2px`, `--drp-font-size-base: 18px`
  - **Shadow DOM note**: CSS variables must be set on the element itself (via class or inline style), not on wrapper divs
  - **Migration**:
    ```html
    <!-- Before (removed) -->
    <web-daterangepicker spacing="lg" font-size="lg" cell-size="lg">

    <!-- After (CSS variables on element) -->
    <web-daterangepicker style="--drp-rem: 15px;">

    <!-- Or via CSS class -->
    <style>
      web-daterangepicker.large { --drp-rem: 15px; }
    </style>
    <web-daterangepicker class="large">
    ```
  - **Files modified**: `_base.scss`, `_modifiers.scss`, `_calendar-grid.scss`, `_header-navigation.scss`, `_badges.scss`, `_variables.scss`, `web-component.ts`
  - See `examples-sizes.html` for comprehensive CSS variable sizing examples

- **Font Size Variables - Unitless Multipliers**: Changed `--base-font-size-*` variables from expecting rem/em units to unitless multipliers
  - Theme-designer now outputs: `--base-font-size-sm: 1.4` (unitless)
  - Component computes: `calc(1.4 * var(--drp-rem))` = 14px
  - Fixes issue where CSS `em`/`rem` units were computed at assignment time on `:root`, not relative to component's `--drp-rem`
  - Font-size-base variables now use format: `calc(var(--base-font-size-sm, 1.4) * var(--drp-rem))`

### Added

- **`--drp-badge-row-height` CSS Variable**: New custom property for configuring badge row height at runtime
  - Default: `16px` (SCSS variable `$drp-badge-max-height`)
  - Override in your styles: `--drp-badge-row-height: 20px`
  - Replaces hard-coded SCSS calculation with configurable CSS variable

- **Base Variables Example** (`examples-base-variables.html`): New interactive demo for testing theme-designer typography integration
  - Google Fonts loader with auto font-family detection
  - Real-time controls for font sizes (2xs-2xl), weights, and line heights
  - Live CSS output panel showing current variable values
  - Floating and inline date picker demos with special dates

### Fixed

- **'block' Mode Forward Selection**: Fixed `disabled-dates-handling="block"` mode where forward selection (left to right) was behaving like 'prevent' mode
  - Forward drag preview was immediately clipping at disabled dates, preventing users from seeing what they were trying to select
  - Now allows preview to span disabled dates visually, then snaps to last enabled date on completion
  - Both forward and backward selection now work consistently

- **Disabled Dates Visual Highlighting in Range**: Fixed `highlight-disabled-in-range` option not showing visible difference
  - When `highlight-disabled-in-range="true"`, disabled dates within a range now show blue tint behind the disabled overlay
  - When `highlight-disabled-in-range="false"`, disabled dates remain gray (no blue tint)
  - Added CSS rule for `.drp-date-picker__day--disabled.drp-date-picker__day--in-range` combination

- **Today Key ('t') Multi-Month Collision**: Pressing 't' to jump to today now correctly adjusts adjacent months in multi-month view
  - Previously, if right column showed Jan 2026 and you pressed 't', it would show Dec 2025 but left column stayed at Jan 2026 (out of order)
  - Now calls `checkAndResolveCollisions()` to ensure all visible months remain in chronological order

- **Badge Row Spacing**: Removed extra `margin-bottom` from `.drp-date-picker__badge-row`
  - Parent `.drp-date-picker__days` gap already provides spacing between rows
  - Reduces vertical whitespace around badge rows

- **Button Font Inheritance**: Added `font-family: inherit` to action buttons (Today, Clear, Apply)
  - Buttons now inherit the custom font from `--base-font-family`
  - Previously buttons used browser default font for `<button>` elements

- **Keyboard Navigation Boundary Enforcement**: Ctrl+Home and Ctrl+End now respect `rolling-year-range`, `min-date`, and `max-date` constraints
  - Previously these shortcuts could navigate outside allowed date ranges
  - Now stops at the configured boundaries

- **monthHeaders Key Format**: Fixed `monthHeaders` map key format to use 1-based months (YYYY-MM where January = 01)
  - Previously used 0-based months internally which didn't match the documented API
  - Keys like "2025-01" now correctly map to January 2025

## [1.6.0] - 2025-12-05

### Added

- **Custom Month Headers** - New `getMonthHeaderCallback` option to customize individual month header text
  - Callback receives `{ month, monthIndex, monthName, year }` and returns custom header string
  - Example: Display room availability like "Jan 2026 (10 rooms)"

- **Month Headers from beforeMonthChangedCallback** - The `beforeMonthChangedCallback` can now return a `monthHeaders` map
  - Key: `"YYYY-MM"` format (e.g., "2026-01")
  - Value: Custom header text to display
  - Useful when header content depends on async-loaded data
  - Priority order: `monthHeaders` > `getMonthHeaderCallback` > default format

- **Themeable Loading Overlay** - New CSS variables for async loading overlay styling
  - `--drp-loading-overlay-background` - Overlay background color (default: semi-transparent white)
  - `--drp-loading-spinner-color` - Spinner border color
  - `--drp-loading-spinner-accent` - Spinner accent/animated color
  - Enables proper dark theme support for loading states

### Changed

- **BREAKING: Unified Theming Variable Renames** - Renamed several CSS variables for consistency with unified theming system across KeenMate components
  - `--drp-accent-text-color` → `--drp-text-on-accent`
  - `--drp-input-disabled-background` → `--drp-input-background-disabled`
  - `--drp-card-bg` → `--drp-dropdown-background`
  - `--drp-tooltip-bg` → `--drp-tooltip-background`
  - `--drp-tooltip-color` → `--drp-tooltip-text-color`
  - This ensures consistent naming patterns across all KeenMate components (web-multiselect, web-daterangepicker, etc.)
  - Tier 1 variables (core colors, inputs, dropdowns, tooltips) now have identical suffixes across components
  - Enables better integration with the [Theme Designer](https://theme-designer.keenmate.dev) tool
  - **Migration**: Find and replace the old variable names with the new ones in your stylesheets

## [1.5.0] - 2025-11-28

### Changed

- **10px-Based Sizing System**: Converted all rem units to a 10px-based system using `--drp-rem: 10px`
  - All spacing, padding, border-radius, font-size, and height values now use `calc(multiplier * var(--drp-rem))`
  - Visual output remains **identical** - same pixel values, cleaner internal math
  - Enables easy scaling by overriding single `--drp-rem` variable
  - Formula: `multiplier = old_rem_value × 16 ÷ 10`

- **New Input Height Values**: Updated input sizes to match Pure Admin design system
  | Size | Value | Pixels |
  |------|-------|--------|
  | XS | 3.1rem | 31px |
  | SM | 3.3rem | 33px |
  | MD | 3.5rem | 35px |
  | LG | 3.8rem | 38px |
  | XL | 4.1rem | 41px |

### Added

- **`--drp-rem` CSS Variable**: New base unit variable for scaling
  - Default: `10px` (produces same visual output as before)
  - Override to scale entire component: `--drp-rem: 1rem` (inherits from document)
  - Three customization methods documented in README

### Documentation

- Updated README with Input Size Scale section and customization examples
- Documented three ways to customize input heights:
  1. Direct px override: `--drp-input-size-md-height: 42px`
  2. Scale via `--drp-rem`: `--drp-rem: 12px`
  3. Override with calc: `--drp-input-size-md-height: calc(4.2 * var(--drp-rem))`

## [1.4.0] - 2025-11-27 ✅ Published

### Added

- **Input Size Attribute**: New `input-size` attribute for controlling input field dimensions
  - Supports 5-level scale: `xs`, `sm`, `md` (default), `lg`, `xl`
  - Consistent with calendar sizing attributes (`spacing`, `font-size`, `cell-size`)
  - Added CSS variables for xs and xl sizes:
    - `--drp-input-size-xs-*` (font, padding-v, padding-h, height, icon-size)
    - `--drp-input-size-xl-*` (font, padding-v, padding-h, height, icon-size)
  - CSS classes: `.drp-input--xs`, `.drp-input--xl` and icon positioning classes

### Changed

- **Complete 5-Level Size Scale**: All size attributes now support consistent xs/sm/md/lg/xl scale
  - `input-size` - Input field size (floating mode only)
  - `spacing` - Calendar spacing scale
  - `font-size` - Calendar font size scale
  - `cell-size` - Calendar day cell size

### Documentation

- Updated API.md with size attributes in attributes table
- Updated AI documentation (ai/basic-usage.txt, ai/INDEX.txt) with correct size attribute usage
- Added Input Size Variants section to CSS Custom Properties documentation

## [1.3.0] - 2025-11-25

### Added

- **Comprehensive Input Styling**: Added complete styling system for input elements with CSS custom properties
  - New `.drp-input` class with full styling (borders, colors, focus states, disabled states)
  - Three size variants: small, medium (default), and large
  - Size variant classes: `.drp-input--sm`, `.drp-input--lg`
  - Proper calendar icon positioning for all sizes via `.drp-date-picker-input--sm/lg`
  - Input-specific CSS custom properties:
    - `--drp-input-background`, `--drp-input-color`
    - `--drp-input-border-color`, `--drp-input-border-color-hover`, `--drp-input-border-color-focus`
    - `--drp-input-placeholder-color`, `--drp-input-disabled-background`
    - `--drp-input-focus-shadow-color`, `--drp-input-focus-shadow-size`
    - `--drp-input-icon-opacity`
    - Size variant variables for sm/md/lg (font, padding, height, icon size)

### Changed

- **CSS Architecture: Decoupled Component Variables** - Eliminated tight coupling between component styles
  - **Problem**: All components directly referenced base variables (e.g., `var(--drp-text-primary)`, `var(--drp-accent-color)`), creating dependencies where changing one component affected unrelated components
  - **Solution**: Added semantic CSS custom property layer that maps component-specific properties to base variables
  - **Benefits**: Each component can now be styled independently without affecting others

  **New Semantic Variables Added** (in `_base.scss`):

  - **Header & Navigation**: `--drp-header-text-color`, `--drp-header-bg-hover`, `--drp-nav-text-color`, `--drp-nav-border-color`, `--drp-nav-bg-hover`, `--drp-rolling-*` variables
  - **Calendar Grid & Days**: `--drp-weekday-color`, `--drp-day-text-color`, `--drp-day-bg-hover`, `--drp-day-selected-bg`, `--drp-day-selected-color`, `--drp-day-focused-outline`, etc.
  - **Summary & Actions**: `--drp-summary-text-color`, `--drp-summary-count-color`, `--drp-button-border-color`, `--drp-button-today-color`, `--drp-button-apply-bg`, etc.
  - **Badges**: `--drp-badge-number-bg`, `--drp-badge-number-color`, `--drp-badge-count-bg`, `--drp-badge-text-bg`
  - **Unified Navigation**: `--drp-unified-range-text-color`, `--drp-unified-month-color`

  **Files Modified**:
  - `src/scss/_base.scss`: Added 60+ semantic CSS custom properties
  - `src/scss/_header-navigation.scss`: Updated to use semantic variables instead of base variables
  - `src/scss/_calendar-grid.scss`: Updated day cells, weekdays to use semantic variables
  - `src/scss/_summary-actions.scss`: Updated summary and buttons to use semantic variables
  - `src/scss/_badges.scss`: Converted from SCSS variables to CSS custom properties

  **Example Usage**:
  ```css
  /* Now you can customize components independently */
  :root {
    /* Customize just the input without affecting calendar */
    --drp-input-background: #f0f0f0;
    --drp-input-border-color: #999;

    /* Customize buttons without affecting day cells */
    --drp-button-today-color: green;
    --drp-button-apply-bg: purple;
  }
  ```

  **Pattern**: Semantic variables default to base variables (e.g., `--drp-input-color: var(--drp-text-primary)`), but can be overridden independently for fine-grained customization.

## [1.2.0] - 2025-01-24

### Fixed

- **Badge styling in Shadow DOM**: Fixed all examples where `badgeClass` or `dayClass` were used without corresponding `customStylesCallback`
  - **Root Cause**: Badge CSS classes (like `'holiday'`, `'event'`, `'price-high'`) were not defined anywhere. Since web component uses Shadow DOM, these styles must be explicitly injected using `customStylesCallback`.
  - **Files Fixed**:
    - `examples-badges-tooltips.html`: Fixed 8 examples (holidaysDemo, cottageDemo, methodMapping, methodTooltips, memberMappingExample, dynamicPricing, dynamicAvailability, combinedExample)
    - `examples-javascript-instantiation.html`: Updated API documentation from old `class`/`badge`/`tooltip` to new `badgeClass`/`badgeText`/`badgeTooltip`/`dayClass`/`dayTooltip`/`isDisabled`
  - **Pattern Applied**: All fixes inject CSS into Shadow DOM using proper selector format:
    ```javascript
    picker.customStylesCallback = () => {
      return `
        .drp-date-picker__badge-cell.your-class-name {
          background-color: ... !important;
          color: ... !important;
          border: ... !important;
        }
      `;
    };
    ```
  - **Badge Classes Styled**: 'holiday', 'event', 'booked', 'price-high', 'price-medium', 'price-low', 'low-availability', 'medium-availability'
  - **Day Classes Styled**: 'low-availability-day'
  - All badge styling now properly displays in Shadow DOM across all example files

### Added

- **Unified Navigation Enhancements**
  - **`unifiedHeaderInteractive` option**: Makes unified header range display clickable to open month/year rolling selector
    - Default: `false` (header is static text only)
    - When enabled, clicking the unified header (e.g., "January 2025 - June 2025") opens the rolling selector
    - Web component attribute: `unified-header-interactive`
    - Only applies when `unifiedNavigation` is enabled
    - **Example**:
      ```html
      <web-daterangepicker
        unified-navigation
        unified-header-interactive
        visible-months-count="6"
        month-layout="grid"
        grid-rows="2"
        grid-columns="3">
      </web-daterangepicker>
      ```

  - **`getUnifiedHeaderCallback` - Custom unified header text**
    - Callback to customize the unified header range display text
    - Receives: `{ firstMonth: Date, lastMonth: Date, anchorMonth: Date, monthNames: string[] }`
    - Returns: HTML string to display in unified header
    - Enables displaying only anchor month instead of full range
    - **Example** (display only anchor month):
      ```javascript
      const picker = new DateRangePicker(input, {
        unifiedNavigation: true,
        visibleMonthsCount: 9,
        unifiedNavigationAnchorIndex: 4,
        getUnifiedHeaderCallback: ({ anchorMonth, monthNames }) => {
          return `${monthNames[anchorMonth.getMonth()]} ${anchorMonth.getFullYear()}`;
          // Returns: "May 2025" for 3×3 grid with center anchor
        }
      });
      ```
    - **Example** (custom range format):
      ```javascript
      getUnifiedHeaderCallback: ({ firstMonth, lastMonth, monthNames }) => {
        return `${monthNames[firstMonth.getMonth()]} - ${monthNames[lastMonth.getMonth()]} ${lastMonth.getFullYear()}`;
        // Returns: "Jan - Sep 2025"
      }
      ```

  - **Multi-month cache improvement**: `beforeMonthChangedCallback` now calculates full visible range for unified navigation mode
    - Previously only calculated ~42 days for first month
    - Now calculates full range across all visible months (e.g., ~180 days for 2×3 grid)
    - Enables proper bulk metadata loading for multi-month displays
    - Significantly reduces API calls when using unified navigation with `beforeMonthChangedCallback`

- **`beforeMonthChangedCallback` - Performance optimization for bulk metadata loading**
  - New callback invoked BEFORE month navigation occurs (before rendering new month)
  - Enables loading bulk metadata for all visible dates in one API call instead of per-day callbacks
  - **Performance**: 1 API call per month vs 35-42 calls with `getDateMetadataCallback`
  - Can block navigation to unavailable months (returns `action: 'block'`)
  - Shows loading overlay automatically during async operations
  - Callback receives context: `{ year, month, monthIndex, firstVisibleDate, lastVisibleDate }`
  - Returns: `{ action: 'accept' | 'block', metadata?: Map<string, DateInfo>, message?: string }`
  - **Example** (hotel availability):
    ```javascript
    const picker = new DateRangePicker(input, {
      beforeMonthChangedCallback: async ({ firstVisibleDate, lastVisibleDate }) => {
        // Single API call for entire month
        const response = await fetch('/api/availability', {
          method: 'POST',
          body: JSON.stringify({
            start: firstVisibleDate.toISOString(),
            end: lastVisibleDate.toISOString()
          })
        });
        const data = await response.json();

        // Build metadata map
        const metadata = new Map();
        data.forEach(day => {
          metadata.set(day.date, {
            badgeText: `$${day.price}`,
            isDisabled: day.available === 0,
            dayTooltip: `${day.available} rooms available`
          });
        });

        return { action: 'accept', metadata };
      }
    });
    ```
  - **Web Component**: Available as property (not attribute)
    ```javascript
    const picker = document.querySelector('web-daterangepicker');
    picker.beforeMonthChangedCallback = async (context) => { ... };
    ```
  - **Priority**: Bulk metadata cache > `getDateMetadataCallback` > `specialDates`
  - See `examples-events.html` for complete examples

### Fixed

- **Unified Navigation: Year range drift in rolling selector**
  - Fixed bug where unified rolling selector's year range would drift after selecting years
  - When `rollingYearRange` not explicitly set, default range (today ± 1) now stays stable
  - Example: Default shows 2024-2026, selecting 2026 keeps range 2024-2026 (previously drifted to 2025-2027)
  - Centralized year/month range calculation via `getEffectiveYearRange()` and `getEffectiveMonthRange()`
  - Both rendering and validation now use same range logic (single source of truth)

- **Navigation buttons now respect rollingYearRange/rollingMonthRange boundaries**
  - Navigation buttons (< >) previously allowed navigating outside configured date ranges
  - Added two-layer boundary enforcement:
    1. Click handler checks if button is disabled before executing navigation
    2. Navigation functions validate target month has enabled days
  - Applies to both unified navigation and individual month navigation
  - Buttons are already visually disabled, now also functionally blocked

- **Unified rolling selector now closes on click outside**
  - Added document-level click handler for all positioning modes
  - **Inline mode**: Clicking outside calendar closes rolling selectors (calendar stays visible)
  - **Floating mode**: Clicking outside calendar closes entire calendar + selectors
  - Matches intuitive behavior of standard dropdown menus
  - Handler properly attached during initialization for inline mode

- **Non-interactive unified headers no longer show hover effects**
  - When `unifiedHeaderInteractive` is false, unified header appeared clickable with hover background
  - Added CSS modifier class `.drp-date-picker__unified-range--static`
  - Non-interactive headers now have default cursor and no hover/active effects
  - Clearly distinguishes clickable vs non-clickable headers

- **Unified Navigation: Individual month headers now non-interactive**
  - Fixed bug where individual month headers were still interactive (clickable) in unified navigation mode
  - Individual month headers now correctly display as static text-only with no prev/next buttons
  - Only the unified header should have navigation controls when `unifiedNavigation` is enabled
  - Eliminates user confusion about which navigation controls are active

- **Unified Navigation: Rolling selector constraints now properly applied**
  - Verified that `rollingYearRange` and `rollingMonthRange` constraints work correctly in unified rolling selector
  - Year and month selectors properly mark disabled years/months
  - Matches behavior of individual month rolling selectors

### Changed

- **BREAKING: Renamed `beforeDateSelect` to `beforeDateSelectCallback`**
  - **What Changed**: To maintain naming consistency across the codebase, the callback property has been renamed.
  - **Naming Convention**: Event handlers (passive) use no suffix (e.g., `onSelect`), while callbacks (active transforms/validation) use "Callback" suffix.
  - **Old API** (removed):
    ```javascript
    const picker = new DateRangePicker(input, {
      beforeDateSelect: async (selection) => {
        return { action: 'accept' };
      }
    });
    ```
  - **New API**:
    ```javascript
    const picker = new DateRangePicker(input, {
      beforeDateSelectCallback: async (selection) => {
        return { action: 'accept' };
      }
    });
    ```
  - **Why**: `beforeDateSelectCallback` actively participates in selection (validates, blocks, adjusts), making it a "callback" not just an "event handler"
  - **Migration**: Simply rename `beforeDateSelect` → `beforeDateSelectCallback` in your code

### Removed

- **BREAKING: Removed deprecated `validateRangeCallback`**
  - The old `validateRangeCallback` has been completely removed
  - Use `beforeDateSelectCallback` instead (works for both single and range modes)

## [1.1.0] - 2025-11-20

### Added

- **`formatSummaryCallback` now available as web component property**
  - Previously only available in JavaScript API, now exposed on `<web-daterangepicker>` element
  - Set directly on web component: `picker.formatSummaryCallback = (data) => { ... }`
  - Allows custom summary formatting in range mode (pricing, night counts, etc.)
  - See updated documentation in `ai/basic-usage.txt` and showcase examples
  - **Example**:
    ```javascript
    const picker = document.querySelector('web-daterangepicker');
    picker.formatSummaryCallback = (data) => {
      const total = data.nights * 150;
      return `${data.nights} nights × $150 = $${total}`;
    };
    ```

### Changed

- **Updated documentation to clarify callback availability**
  - `ai/basic-usage.txt`: Added comprehensive section on web component callback properties
  - `ai/INDEX.txt`: Added new "WEB COMPONENT CALLBACK PROPERTIES" section
  - Most callbacks are now properly exposed as web component properties
  - Only `customStrings` and `actionButtons` remain JavaScript API only

### Fixed

- **Updated `examples-basic.html` to use proper API**
  - Changed from accessing private `picker` property to using public `formatSummaryCallback` property
  - Removes reliance on internal implementation details

### Removed

- **BREAKING: Removed `isDateDisabled` callback option**
  - **What Changed**: The `isDateDisabled` callback has been completely removed from the API. Use `getDateMetadataCallback` instead.
  - **Old API** (removed):
    ```javascript
    const picker = new DateRangePicker(input, {
      isDateDisabled: (date) => {
        return date.getDay() === 0 || date.getDay() === 6; // Boolean return
      }
    });
    ```
  - **New API** (correct):
    ```javascript
    const picker = new DateRangePicker(input, {
      getDateMetadataCallback: (date) => {
        const isWeekend = date.getDay() === 0 || date.getDay() === 6;
        return isWeekend ? { isDisabled: true } : null; // DateInfo object or null
      }
    });
    ```
  - **Why**: This removes API inconsistency. The `getDateMetadataCallback` is more powerful as it allows both disabling dates AND adding visual metadata (badges, tooltips, custom classes) in a single callback.
  - **Migration Guide**:
    1. Find all uses of `isDateDisabled` in your code
    2. Replace with `getDateMetadataCallback`
    3. Change return value from boolean to `{ isDisabled: true }` or `null`
    4. Optionally add visual metadata like badges or tooltips
  - **Files Modified**: `src/types.ts`, `src/web-component.ts`, `src/date-picker-validation.ts`, `src/date-picker.ts`

## [1.0.0] - PUBLISHED - 2025-11-20

### Changed

- **BREAKING: Logging System - Complete Rewrite**
  - **Global API Namespace**: Migrated from `window.keenmate.daterangepicker` to `window.components['web-daterangepicker']`
    - **Old**: `window.keenmate.daterangepicker.version()`
    - **New**: `window.components['web-daterangepicker'].version()`
  - **Logger Naming**: Renamed loggers to match hierarchical category system
    - `initLogger` → `drpLogger` (main logger for initialization and general logs)
    - All other loggers renamed to hierarchical categories: `DRP`, `DRP:RENDERING`, `DRP:INTERACTION`, `DRP:SELECTION`, `DRP:NAVIGATION`, `DRP:UI`, `DRP:VALIDATION`, `DRP:DRAG`
  - **Color-Coded Console Output**: Added styled console logs matching svelte-spa-router pattern
    - Blue for debug, green for info, orange for warn, red for error
    - Timestamps with milliseconds for precise debugging
    - Format: `[HH:MM:SS.mmm] [LEVEL] [CATEGORY] message`
  - **New Logging API**: Exposed via `window.components['web-daterangepicker'].logging`
    - `enableLogging()` - Enable all loggers at debug level
    - `disableLogging()` - Silence all loggers
    - `setLogLevel(level)` - Set all loggers to specific level ('trace' | 'debug' | 'info' | 'warn' | 'error' | 'silent')
    - `setCategoryLevel(category, level)` - Set specific category level (e.g., 'DRP:RENDERING', 'debug')
    - `getCategories()` - Get array of all available categories
  - **Files Modified**:
    - `src/logger.ts` - Complete rewrite with loglevel-plugin-prefix, custom methodFactory, color scheme
    - `src/index.ts` - Changed global namespace, added logging property to API
    - `src/date-picker.ts` - Updated imports (`initLogger` → `drpLogger`, `setLoggingEnabled` → `enableLogging/disableLogging`)
  - **Usage Example**:
    ```javascript
    // Enable all logging
    window.components['web-daterangepicker'].logging.enableLogging()

    // Set specific category to debug
    window.components['web-daterangepicker'].logging.setCategoryLevel('DRP:RENDERING', 'debug')

    // Get all categories
    window.components['web-daterangepicker'].logging.getCategories()
    // Returns: ['DRP', 'DRP:RENDERING', 'DRP:INTERACTION', 'DRP:SELECTION', 'DRP:NAVIGATION', 'DRP:UI', 'DRP:VALIDATION', 'DRP:DRAG']

    // Disable all logging
    window.components['web-daterangepicker'].logging.disableLogging()
    ```

- **Callback property names** for clarity and consistency
  - `renderDay` → `renderDayCallback`
  - `renderDayContent` → `renderDayContentCallback`
  - `getDateMetadata` → `getDateMetadataCallback`

### Added

- **Size Control Attributes**: New `spacing` and `font-size` attributes for easy calendar sizing
  - **`spacing` attribute**: Controls gaps, padding, and calendar width
  - **`font-size` attribute**: Controls all text sizing
  - **Values**: `"xs"` (0.7×) | `"sm"` (0.85×) | `"md"` (1.0×, default) | `"lg"` (1.2×) | `"xl"` (1.4×)
  - **Usage**:
    ```html
    <!-- Small compact picker -->
    <web-daterangepicker spacing="sm" font-size="sm"></web-daterangepicker>

    <!-- Large picker for desktop -->
    <web-daterangepicker spacing="lg" font-size="lg"></web-daterangepicker>

    <!-- Independent control: large text, compact spacing -->
    <web-daterangepicker spacing="sm" font-size="lg"></web-daterangepicker>
    ```
  - **JavaScript API**:
    ```javascript
    const picker = document.querySelector('web-daterangepicker');
    picker.spacing = 'lg';      // Property setter
    picker.fontSize = 'xl';     // Property setter
    ```
  - **Implementation**: Applies existing `.drp-spacing-*` and `.drp-font-*` CSS classes to the component element
  - **Benefits**:
    - No wrapper divs needed (works with Shadow DOM)
    - Dynamic sizing via JavaScript properties
    - Independent font and spacing control
    - No re-initialization when size changes (just CSS updates)
  - **Files Modified**:
    - `src/web-component.ts`: Added size attribute handling, `applySizeStyles()` method, getters/setters
  - **Replaces**: Wrapper div approach with CSS classes (though CSS classes still work for advanced use)

## [1.0.0-rc08] - 2025-11-13

### Fixed

- **Critical: RC07 was published without today's fixes**: RC07 was built from outdated dist folder (Nov 12 build)
  - This version correctly includes all fixes from rc06 and rc07
  - Updated Makefile: `make publish` now runs `clean-dist` before building
  - Ensures published package always contains latest source code changes

## [1.0.0-rc07] - 2025-11-13

### Changed

- **BREAKING: Calendar Trigger Modes Renamed**: Replaced `calendar-open-trigger` values for better clarity
  - **Old values**: `"auto"` | `"button"`
  - **New values**: `"focus"` | `"typing"` | `"manual"`
  - **Migration Guide**:
    - `"auto"` → `"focus"` (default behavior - opens on input focus)
    - `"button"` → `"manual"` (opens only via button click or programmatic calls)
    - NEW: `"typing"` mode opens calendar when user starts typing
  - **Files Updated**:
    - `src/types.ts`: Updated DatePickerOptions interface
    - `src/date-picker.ts`: Implemented three distinct trigger modes with proper event listeners
    - `src/web-component.ts`: Updated attribute parsing, default is now `"focus"`
  - **New Examples**: Added "Calendar Trigger Modes" section in `examples-basic.html` demonstrating all three modes

### Added

- **Typing Trigger Mode**: New `calendar-open-trigger="typing"` mode that opens calendar when user starts typing in the input
  - Useful for search-as-you-type interfaces
  - Calendar opens automatically when input value length > 0
  - Example: Start typing "2025" and calendar opens showing that year

## [1.0.0-rc06] - 2025-11-13

### Fixed

- **Critical: Month Offset Bug**: Fixed +1 month offset when parsing `data-date` attributes
  - **Root Cause**: `data-date` stores months in 1-based format (1-12), but JavaScript `Date` constructor expects 0-based months (0-11)
  - **Impact**: When selecting November 3-4, the range was actually created for December 3-4. Drag interactions also selected wrong months.
  - **Files Fixed**:
    - `src/date-picker-selection.ts` (lines 99, 193): Added `month - 1` when creating Date from selected day and when tracking focused day
    - `src/date-picker-interaction.ts` (lines 100, 222, 373): Added `month - 1` in drag start, drag move, and drag end handlers
    - `src/date-picker-navigation.ts` (lines 179, 258, 312): Added `month - 1` in keyboard navigation functions
    - `src/date-picker-rendering.ts` (line 739): Added `month - 1` in updateDragPreview to fix drag visual preview
  - **Test File**: Added `test-month-bug.html` to verify fix with 3 test cases (single date, range, cross-month)
  - Now `data-date="2025-11-12"` correctly creates November 12, not December 12

- **Missing Function Import**: Fixed `normalizeDate is not defined` error
  - **Location**: `src/date-picker.ts` line 152
  - **Fix**: Changed `normalizeDate()` to `Validation.normalizeDate()` to use proper namespace
  - This error prevented ALL date pickers from initializing

- **Missing Script Import**: Fixed custom rendering examples not displaying
  - **Location**: `examples-custom-rendering.html`
  - **Fix**: Added `<script type="module" src="/src/index.ts"></script>` to load web component
  - All 6 custom rendering examples now work correctly

## [1.0.0-rc05] - 2025-11-13

### Added

- **Custom Day Cell Rendering**: Added comprehensive customization API with slots and render callbacks
  - **Named Slots per Day**: Declarative HTML customization using `<div slot="day-YYYY-MM-DD">`
    - Example: `<div slot="day-2025-01-15">Custom content</div>`
    - Perfect for marking specific special dates, events, or holidays
    - Highest priority - overrides callbacks and default rendering

  - **`renderDay` Callback**: Full replacement of day cell content
    - Signature: `(data: DayRenderData) => HTMLElement | string | null`
    - Replaces entire day cell content with custom rendering
    - Use for dynamic content like prices, availability, complex layouts
    - Second priority - used when no slot exists for that day

  - **`renderDayContent` Callback**: Augmentation of default day cell
    - Signature: `(data: DayRenderData) => HTMLElement | string | null`
    - Adds content to default day number display
    - Use for badges, icons, indicators that accompany the day number
    - Third priority - used when no slot and no `renderDay`

  - **DayRenderData Interface**: Complete context provided to callbacks
    - Date information: `date` (Date object), `dateString` (ISO format), `dayNumber` (1-31)
    - State flags: `isDisabled`, `isSelected`, `isStartDate`, `isEndDate`, `isInRange`, `isToday`, `isWeekend`
    - Context: `monthIndex`, `element` (default rendered element), `picker` (picker instance)

  - **Priority System**: Three-tier rendering with clear precedence
    1. Per-day slots (highest) - declarative HTML for specific dates
    2. `renderDay` callback - programmatic full replacement
    3. `renderDayContent` callback - programmatic augmentation
    4. Default rendering (lowest) - built-in day number display

  - **Web Component Integration**: Properties exposed on `<web-daterangepicker>` element
    - `picker.renderDay = (data) => { ... }` - Set callback via JavaScript
    - `picker.renderDayContent = (data) => { ... }` - Set callback via JavaScript
    - Callbacks trigger automatic re-render when changed

  - **Examples File**: Created `examples-custom-rendering.html` with 6 complete examples
    - Per-day slots with events and holidays
    - Hotel booking with dynamic pricing
    - Event calendar with indicators
    - Weekend highlighting based on state
    - Mixed slots + callbacks pattern
    - Real-world booking system with totals

  - **Files Modified**:
    - `src/types.ts`: Added `DayRenderData` interface and `renderDay`/`renderDayContent` options
    - `src/date-picker.ts`: Added callback options to constructor (lines 117-118)
    - `src/date-picker-rendering.ts`:
      - Refactored `renderDays()` to wrap content in `<slot>` tags (line 377)
      - Added `processRenderCallbacks()` function to handle callback execution (lines 391-490)
      - Checks slot content, calls callbacks, injects results into DOM
    - `src/web-component.ts`:
      - Added `_renderDay` and `_renderDayContent` private properties
      - Added public getters/setters with auto re-render (lines 429-456)
      - Pass callbacks to picker options (lines 172-173)

### Technical Details

- **Slot Implementation**: Uses HTML `<slot>` elements with named slots for each day
  - Slot names follow format: `day-YYYY-MM-DD` (e.g., `day-2025-01-15`)
  - Default content is day number, replaced by user's slotted content
  - Uses `assignedNodes()` to detect if user provided content

- **Callback Processing**: Runs after DOM update in `renderDays()`
  - Queries all `.drp-date-picker__day` elements
  - Builds `DayRenderData` object with complete state
  - Checks for slot content first (skip callback if slot exists)
  - Executes callback and injects result (HTML string or HTMLElement)
  - Error handling with try-catch and console logging

- **State Classes**: Component ALWAYS adds state CSS classes to container
  - `drp-date-picker__day--disabled`, `--selected`, `--range-start`, etc.
  - Users can leverage these for styling or ignore for complete custom styling
  - Hybrid approach: component manages container, callbacks manage content

## [1.0.0-rc04] - 2025-11-13

### Added

- **Rolling Selector Range Constraints**: Added `rollingYearRange` and `rollingMonthRange` options to limit date selection
  - `rollingYearRange`: Control which years appear in rolling selector and are selectable
    - Examples: `"2025"` (single year), `"2024-2026"` (range)
    - Acts as PRIMARY constraint - dates outside this range are disabled
  - `rollingMonthRange`: Control which months appear in rolling selector and are selectable
    - Format: `"MM-MM"` (e.g., `"06-08"` for summer months, `"11-12"` for year-end)
    - Acts as PRIMARY constraint - dates outside this range are disabled
  - Both options filter the rolling selector lists AND disable dates in the calendar grid
  - Added to `types.ts`, `date-picker.ts`, `web-component.ts` as `rolling-year-range` and `rolling-month-range` attributes
  - Default year range changed from ±50 years to ±1 year (3 years total) when no constraints specified

- **Initial Date Option**: Added `initialDate` option to control which month/year displays when calendar opens
  - Format: Date object or date string (e.g., `"2024-10-01"`)
  - Web component attribute: `initial-date`
  - Smart defaults when not specified:
    - If rolling ranges set: Uses first day of first allowed year/month
    - Else if today is before `minDate`: Uses `minDate`
    - Else if today is after `maxDate`: Uses `maxDate`
    - Else: Uses today
  - Added to `types.ts`, `date-picker.ts`, `web-component.ts`

- **Rolling Selector Examples**: Added comprehensive examples section in `examples-basic.html`
  - Current Year Only
  - Limited to 2025 (via date constraints)
  - Summer Months Only (June-August)
  - Q4 Business Planning (Oct-Dec 2024)
  - Year-End Booking (Nov-Dec only)
  - Multi-Year Range (2024-2026)

### Fixed

- **Rolling Selector Parameters Not Working**: Fixed critical bug where `rollingYearRange` and `rollingMonthRange` were not being applied
  - Root cause: Options were read by web component but never copied to `this.options` in `PureDatePicker` constructor
  - Added missing properties to options object in `date-picker.ts` (lines 114-115)

- **Date Validation Logic**: Made rolling ranges PRIMARY constraints, min/max dates SECONDARY
  - Updated `isDateDisabledInternal()` to check year/month ranges FIRST before other constraints
  - Example: `rolling-month-range="06-07"` only allows June-July dates, even if `min-date/max-date` span full year
  - If ranges are outside min/max dates, all dates are disabled (correct behavior)
  - Added parser helper methods `parseYearRange()` and `parseMonthRange()` to picker class

- **Rolling Selector Width Jump**: Fixed calendar width shrinking by ~0.5rem when opening month/year selector
  - Root cause: Rolling selector had different gap spacing than calendar grid
  - Solution 1: Changed rolling selector gap from `--drp-spacing-md` to `--drp-spacing-xs` in `_header-navigation.scss`
  - Solution 2: Added dynamic width calculation (like height) in `date-picker-rendering.ts`
    - Captures `offsetWidth` of days grid on first render
    - Rounds up with `Math.ceil()` for consistency
    - Sets explicit `style.width` on rolling selector
  - Calendar now maintains consistent width when toggling views

- **Auto-scroll on Rolling Selector Open**: Removed automatic scroll-to-selected-item behavior
  - Removed `scrollIntoView()` calls from `renderRollingSelector()` (lines 395, 414 in `date-picker-rendering.ts`)
  - Selector now stays at top position when opened, providing better UX

- **Month Range Rendering**: Fixed month list to only show months within configured range
  - Changed from rendering all 12 months (with some disabled) to only rendering months in `rolling-month-range`
  - Loop now iterates from `monthRange.min` to `monthRange.max` only
  - Disabled validation still applies to rendered months based on min/max dates

- **Year Range Default**: Reduced default year range for better UX
  - Changed from ±50 years (101 years!) to ±1 year (3 years total)
  - When `min-date/max-date` set but no `rolling-year-range`, automatically constrains to years from those dates
  - Much more sensible default for most use cases

### Changed

- **Validation Logic Priority**: Rolling selector ranges now act as primary constraints
  - Order of validation in `isDateDisabledInternal()`:
    1. Check `rollingYearRange` - disable if outside year range
    2. Check `rollingMonthRange` - disable if outside month range
    3. Check `minDate/maxDate` - disable if outside date range
    4. Check disabled weekdays, disabled dates, custom callbacks
  - This ensures month/year ranges define the "allowed universe" of dates

## [1.0.0-rc03] - 2025-11-11

### Fixed

- **Range Mode Selection Border (Multi-Month)**: Completed fix for visual bug where original clicked date retained focused styling when dragging a range from a different month column
  - Previously only worked within same month column
  - Now properly clears both visual classes and focus state across all month columns in multi-month display
  - Fixed in `date-picker-interaction.ts` lines 119-125:
    - Clears `focusedDayIndex` to prevent re-applying focus during re-render
    - Removes all selection-related CSS classes (`--range-start`, `--range-end`, `--selected`, `--focused`) from all day elements
  - Ensures clean visual state when starting new range from different month

### Removed

- **Old SCSS File**: Removed `src/scss/_date-picker.scss.old` (replaced by modular SCSS architecture)

### Added

- **Example Files**: Added comprehensive example HTML files
  - `examples-basic.html` - Basic usage examples
  - `examples-logging.html` - Logging and debugging examples
  - `examples-theming.html` - Theming and customization examples

## [1.0.0-rc02] - 2025-11-11

### Added

- **Convenience Package Exports**: Added direct exports for commonly used SCSS files
  - `@keenmate/web-daterangepicker/scss/variables` - Direct access to SCSS variables
  - `@keenmate/web-daterangepicker/scss/base` - Direct access to CSS custom properties definitions
  - Makes it easier to import just the variables or base styles without traversing paths

### Fixed

- **Dark Theme Color System**: Fixed theming system to support proper dark mode and custom color schemes
  - **Root Cause**: CSS color properties were missing from month titles and day cells, causing text to default to black
  - **Added Missing Color Declarations**:
    - Added `color: var(--drp-text-primary)` to `.drp-date-picker__month-year` in `_header-navigation.scss`
    - Added `color: var(--drp-text-primary)` to `.drp-date-picker__day` in `_calendar-grid.scss`
  - **New CSS Variables for Themeable Text Colors**:
    - Added `--drp-accent-text-color` for text on accent-colored backgrounds (default: white)
    - Added `--drp-button-text-color` for button text (default: white)
  - **Replaced Hardcoded Colors**: Converted all hardcoded white text colors to CSS variables:
    - Selected days, range dates, and drag preview edges now use `var(--drp-accent-text-color)`
    - Apply button now uses `var(--drp-button-text-color)`
    - Rolling selector selected items now use `var(--drp-accent-text-color)`
  - **Updated Dark Theme Example**: Enhanced `examples-theming.html` with proper dark mode colors:
    - `--drp-text-primary: #f1f5f9` (light text for dark backgrounds)
    - `--drp-accent-text-color: #ffffff` (white text on blue accents)
    - `--drp-button-text-color: #ffffff` (white text on buttons)
  - This enables full theming support where accent colors, backgrounds, and text colors can all be customized independently
- **SCSS Import Structure**: Fixed web component to use new modular SCSS architecture
  - Changed `web-component.ts` to import `./scss/main.scss` instead of old monolithic `_date-picker.scss`
  - Ensures all color properties from modular files are included in the build
  - Renamed old file to `_date-picker.scss.old` to prevent confusion
- **Range Mode Selection Border**: Fixed visual bug where the original clicked date retained its selection border when dragging a range from a different date
  - When clicking a date and then dragging from a different date, the picker now correctly clears the old selection
  - Prevents confusing visual state where multiple dates appear selected
  - Fixed in `date-picker-interaction.ts` startDrag function
- **Month/Year Selector Navigation Interference**: Fixed selector staying open when navigation buttons are clicked
  - Month/year rolling selector now automatically closes when users click previous/next month buttons (< >)
  - Prevents scroll jumping and layout issues caused by open selector during month navigation
  - Fixed in `date-picker-navigation.ts` prevMonth and nextMonth functions

### Documentation

- **Input Styling Limitation**: Documented Shadow DOM limitation for input field styling
  - Added comprehensive warning section in Custom Styling documentation page
  - Explained why component cannot style the `<input>` element directly (Shadow DOM encapsulation)
  - Provided CSS examples for styling inputs in global styles
  - Included framework examples for Tailwind CSS and Bootstrap
  - Cross-referenced with API documentation Known Limitations section
- **Placeholder Clarification**: Documented that `placeholder` attribute must be set explicitly even when using `display-format-mask`
  - The `display-format-mask` only provides localized format tokens for display
  - The `placeholder` attribute controls the actual input placeholder text
  - Both should be set for optimal user experience

## [2.0.0] - 2025-11-06

### BREAKING CHANGES - Comprehensive Naming Refactor

This release focuses entirely on improving naming clarity and self-documentation across the entire API. All changes are **breaking** and require migration.

### Added

#### Internationalization (i18n)

Complete i18n support with automatic locale detection, built-in translations, and full customization:

- **Auto Locale Detection**: Set `locale="auto"` to automatically detect user's browser language
- **Built-in Locales**: English (`en`), German (`de`), French (`fr`), Spanish (`es`)
- **Intl API Integration**: Automatically localized weekday and month names via `Intl.DateTimeFormat`
- **Dual Mask System**:
  - `date-format-mask`: Used for validation (always English tokens: YYYY, MM, DD)
  - `display-format-mask`: Shown to users (localized tokens: aaaa for Spanish año, jjjj for German jahr)
  - Example: `date-format-mask="YYYY-MM-DD"` with `display-format-mask="dd/mm/aaaa"` for Spanish
- **Custom String Overrides**: Override any UI string via `customStrings` option
  - Button labels: `today`, `clear`, `apply`
  - Summary text: `preview`, `day`/`days`, `night`/`nights`
- **New Attributes**:
  - `locale`: Set language (`'auto'`, `'en'`, `'de'`, `'fr'`, `'es'`)
  - `display-format-mask`: Localized format hint for users
- **New Options**:
  - `locale`: Language code or `'auto'`
  - `displayFormatMask`: Localized format mask
  - `customStrings`: Partial<LocaleStrings> for overriding UI text
- **New TypeScript Interface**: `LocaleStrings` for type-safe custom translations

**Example Usage:**

```html
<!-- Spanish with auto-detection -->
<web-daterangepicker locale="auto"></web-daterangepicker>

<!-- Explicit Spanish with localized display mask -->
<web-daterangepicker
  locale="es"
  date-format-mask="YYYY-MM-DD"
  display-format-mask="dd/mm/aaaa"
  placeholder="Selecciona una fecha">
</web-daterangepicker>
```

```javascript
// German with custom string overrides
const picker = new PureDatePicker(input, {
  locale: 'de',
  dateFormatMask: 'DD.MM.YYYY',
  displayFormatMask: 'tt.mm.jjjj',
  customStrings: {
    today: 'Jetzt',
    clear: 'Zurücksetzen'
  }
});
```

### Fixed

- **Grid Layout Overflow**: Fixed floating calendar popups with grid layouts not being visible on smaller screens
  - Added `max-width: calc(100vw - 2rem)` to prevent calendar from extending beyond viewport
  - Added `box-sizing: border-box` to include padding in width calculation
  - Grid layouts (especially 2×3 with 6 months) now properly constrain to viewport width

#### Renamed Web Component Attributes (HTML)

| Old Name | New Name | Reason |
|----------|----------|--------|
| `mode` | `selection-mode` | Clarifies this controls selection behavior |
| `format` | `date-format-mask` | Specifies this is for date formatting |
| `months-to-show` | `visible-months-count` | More explicit about what the number represents |
| `trigger` | `calendar-open-trigger` | Clarifies what is being triggered |
| `disabled-days` | `disabled-weekdays` | Distinguishes from days of month (0-6 are weekdays) |
| `display` | `positioning-mode` | More explicit about what is being displayed |
| `layout` | `month-layout` | Clarifies this controls month arrangement |
| `range-disabled-mode` | `range-disabled-handling` | Better describes the behavior |
| `position` | `calendar-placement` | More specific about what is being positioned |

#### Renamed DatePicker Options (JavaScript/TypeScript)

| Old Name | New Name |
|----------|----------|
| `mode` | `selectionMode` |
| `position` | `calendarPlacement` |
| `monthsToShow` | `visibleMonthsCount` |
| `format` | `dateFormatMask` |
| `calendarTrigger` | `calendarOpenTrigger` |
| `display` | `positioningMode` |
| `layout` | `monthLayout` |
| `disabledDays` | `disabledWeekdays` |
| `getDateInfo` | `getDateMetadata` |
| `rangeDisabledMode` | `rangeDisabledHandling` |

#### Renamed Public Methods

| Old Name | New Name | Reason |
|----------|----------|--------|
| `getValue()` | `getInputValue()` | Clarifies it returns the input's value |
| `setValue()` | `setInputValue()` | Clarifies it sets the input's value |
| `clear()` | `clearSelection()` | Explicit about what is being cleared |

#### Renamed TypeScript Interfaces

| Old Name | New Name | Reason |
|----------|----------|--------|
| `SpecialDate` | `DecoratedDate` | Better describes dates with custom styling/labels |

#### Renamed CSS Classes (ALL)

**All CSS classes** have been renamed from `pa-*` prefix to `drp-*` prefix (Date Range Picker):

- `pa-date-picker` → `drp-date-picker`
- `pa-input` → `drp-input`
- `pa-date-picker__day` → `drp-date-picker__day`
- ... and 100+ other classes

### Migration Guide

#### For HTML/Web Component Users

```html
<!-- BEFORE (v1.0.0-rc01) -->
<web-daterangepicker
  mode="range"
  format="DD/MM/YYYY"
  months-to-show="2"
  trigger="auto"
  disabled-days="0,6"
  range-disabled-mode="block"
  display="floating"
  layout="grid"
  position="bottom">
</web-daterangepicker>

<!-- AFTER (v2.0.0) -->
<web-daterangepicker
  selection-mode="range"
  date-format-mask="DD/MM/YYYY"
  visible-months-count="2"
  calendar-open-trigger="auto"
  disabled-weekdays="0,6"
  range-disabled-handling="block"
  positioning-mode="floating"
  month-layout="grid"
  calendar-placement="bottom">
</web-daterangepicker>
```

#### For JavaScript/TypeScript Users

```javascript
// BEFORE (v1.0.0-rc01)
const picker = new PureDatePicker(input, {
  mode: 'range',
  format: 'DD/MM/YYYY',
  monthsToShow: 2,
  calendarTrigger: 'auto',
  display: 'floating',
  layout: 'horizontal',
  position: 'bottom-start',
  disabledDays: [0, 6],
  specialDates: [...],
  getDateInfo: (date) => {...},
  rangeDisabledMode: 'allow'
});

picker.setValue('2025-01-01');
const value = picker.getValue();
picker.clear();

// AFTER (v2.0.0)
const picker = new PureDatePicker(input, {
  selectionMode: 'range',
  dateFormatMask: 'DD/MM/YYYY',
  visibleMonthsCount: 2,
  calendarOpenTrigger: 'auto',
  positioningMode: 'floating',
  monthLayout: 'horizontal',
  calendarPlacement: 'bottom-start',
  disabledWeekdays: [0, 6],
  specialDates: [...],  // Uses DecoratedDate interface
  getDateMetadata: (date) => {...},
  rangeDisabledHandling: 'allow'
});

picker.setInputValue('2025-01-01');
const value = picker.getInputValue();
picker.clearSelection();
```

#### For CSS Customization

```css
/* BEFORE (v1.0.0-rc01) */
.pa-date-picker { ... }
.pa-date-picker__day { ... }
.pa-input { ... }

/* AFTER (v2.0.0) */
.drp-date-picker { ... }
.drp-date-picker__day { ... }
.drp-input { ... }
```

#### For Size Wrapper Classes

Size wrapper classes remain unchanged:
- `.drp-font-xs/sm/md/lg/xl` (no change - already used drp prefix)
- `.drp-spacing-xs/sm/md/lg/xl` (no change - already used drp prefix)

---

## [1.0.0-rc01] - 2025-11-06

### Added

#### Core Features
- **Grid Layout Support**: Added 2×3 grid calendar layout for displaying multiple months
  - New `layout` option: `'horizontal'` (default) or `'grid'`
  - New `gridRows` and `gridColumns` options for controlling grid dimensions
  - Responsive grid that adapts to screen size (3 columns → 2 columns → 1 column)
  - Support for both inline and floating display modes
- **Position Control**: Added `position` attribute for controlling popup placement
  - Supports all Floating UI positions: `bottom`, `bottom-start`, `bottom-end`, `top`, `top-start`, `top-end`, `left`, `right`
  - Smart default positioning: center for grid layouts, left-aligned for horizontal layouts
- **Pre-filled Value Support**: Calendar now correctly displays dates from pre-filled input values on initialization

#### Independent Font & Spacing System
- **BREAKING CHANGE**: Replaced `.drp-size-*` classes with independent control
  - New `.drp-font-xs/sm/md/lg/xl` classes - Control text sizing only (0.7×, 0.85×, 1×, 1.2×, 1.4× scales)
  - New `.drp-spacing-xs/sm/md/lg/xl` classes - Control gaps/density only (0.7×, 0.85×, 1×, 1.2×, 1.4× scales)
  - Mix any font size with any spacing density (e.g., large readable text in compact layout)
- **Enhanced Responsive Behavior**: Font and spacing now scale independently at breakpoints
  - Desktop (>1200px): Applied size
  - Tablet (768px-1200px): Scales down one level
  - Mobile (<768px): Scales down two levels

#### Navigation Improvements
- **Smart Navigation Buttons**: Previous/next month buttons now disable when adjacent months have no enabled days
  - Added `hasEnabledDaysInMonth()` function to check date availability
  - Visual disabled state with reduced opacity and pointer-events disabled

#### Range Selection Enhancements
- **Drag-to-Draw Ranges**: Users can now draw ranges by dragging without clicking first
  - Start dragging from any enabled day to create a new range
  - No need to click first, then drag - just drag from the start date
  - Works seamlessly with existing drag-to-adjust functionality

#### Architecture
- **Pure Functional Refactoring**: Converted from mixin-based to pure functional architecture
  - Functions with explicit parameters instead of `this` context
  - Modular organization: separate files for validation, rendering, navigation, selection, interaction, UI
  - Improved maintainability and testability
  - Eliminated `this` binding issues

### Fixed
- **Spacing Consistency**: Fixed day cell spacing to scale proportionally with size modifiers
  - Vertical spacing between date rows now uses CSS variables (changed `gap: 0` → `gap: var(--drp-spacing-xs)`)
  - Badge row spacing now scales with size (changed hard-coded `2px` → `var(--drp-spacing-xs)`)
  - Badge dimensions now scale with font size (changed hard-coded `1rem` → `var(--drp-font-size-base)`)
  - Badge font size now scales properly (changed hard-coded `0.7rem` → `var(--drp-font-size-2xs)`)
- **Grid Layout Border/Overflow**: Fixed grid calendars to properly contain content
  - Inline calendars now use `width: fit-content` instead of `100%`
  - Grid columns use `minmax(0, 1fr)` to allow proper shrinking
  - Individual months in grid have `min-width: 0` to let grid control sizing

### Changed
- **Web Component Attributes**: Added new observed attributes for grid and positioning
  - `layout`: Controls calendar layout mode (`'horizontal'` or `'grid'`)
  - `grid-rows`: Number of rows for grid layout
  - `grid-columns`: Number of columns for grid layout
  - `position`: Controls popup positioning
- **Default Positioning Logic**: Smart defaults based on layout type
  - Grid layouts: centered below input (`'bottom'`)
  - Horizontal layouts: left-aligned below input (`'bottom-start'`)

### Migration Guide (Breaking Changes)

#### Size Modifier Classes
Old combined size classes have been replaced with independent font and spacing classes:

```html
<!-- Before (v0.x) -->
<div class="drp-size-lg">
  <web-daterangepicker></web-daterangepicker>
</div>

<!-- After (v1.0.0-rc01) -->
<div class="drp-font-lg drp-spacing-lg">
  <web-daterangepicker></web-daterangepicker>
</div>

<!-- Or mix sizes independently -->
<div class="drp-font-lg drp-spacing-xs">
  <web-daterangepicker></web-daterangepicker>
</div>
```

**Migration mapping:**
- `.drp-size-xs` → `.drp-font-xs .drp-spacing-xs`
- `.drp-size-sm` → `.drp-font-sm .drp-spacing-sm`
- `.drp-size-md` → `.drp-font-md .drp-spacing-md` (or omit for defaults)
- `.drp-size-lg` → `.drp-font-lg .drp-spacing-lg`
- `.drp-size-xl` → `.drp-font-xl .drp-spacing-xl`

### Documentation
- Added comprehensive examples for all new features in index.html
  - Grid layout examples (floating popup and inline)
  - Position control examples (6 different positions)
  - Independent font/spacing combinations
  - Responsive sizing examples

---

## [Earlier Versions]

Previous version history not documented. This is the first official changelog entry.
