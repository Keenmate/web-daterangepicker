# Size Variables

Everything scales off one unit, `--drp-rem` (default `10px`) — the same model as `@keenmate/web-multiselect`
(`--ms-rem`). There is no size attribute: set `--drp-rem` on the element (or a theme layer) and the field, the
calendar popup and the icons scale together. The presets are just `--drp-rem` values:

| Preset | `--drp-rem` | Input height (3.5×) | Input font (1.4×) |
|--------|-------------|---------------------|-------------------|
| xs | `8px` | 28px | 11px |
| sm | `9px` | 31px | 13px |
| md (default) | `10px` | 35px | 14px |
| lg | `12px` | 42px | 17px |
| xl | `14px` | 49px | 20px |

## Input Field

One set of field metrics; override one for a targeted tweak.

| Variable | Value | Pixels (at 10px) |
|----------|-------|------------------|
| `--drp-input-height` | `calc(var(--base-input-size-md-height, 3.5) * var(--drp-rem))` | 35px |
| `--drp-input-font-size` | `calc(var(--base-font-size-sm, 1.4) * var(--drp-rem))` | 14px |
| `--drp-input-padding-v` | `calc(0.8 * var(--drp-rem))` | 8px |
| `--drp-input-padding-h` | `calc(1.2 * var(--drp-rem))` | 12px |
| `--drp-input-gap` | `calc(0.6 * var(--drp-rem))` | 6px |
| `--drp-input-icon-size` | `1em` (of the field font) — the calendar icon; the ✕ glyph matches it | 14px |
| `--drp-input-clear-icon-size` / `--drp-input-clear-size` | unset = `--drp-input-icon-size` / that + `0.4em` | 14px / 19.6px |

---

## Base Typography Scale

These are the base font size variables used throughout the component (not input-specific).

| Name | Variable | Value | Pixels |
|------|----------|-------|--------|
| 2xs | `--drp-font-size-2xs` | `calc(1.0 * var(--drp-rem))` | 10px |
| xs | `--drp-font-size-xs` | `calc(1.2 * var(--drp-rem))` | 12px |
| sm | `--drp-font-size-sm` | `calc(1.4 * var(--drp-rem))` | 14px |
| base | `--drp-font-size-base` | `calc(1.6 * var(--drp-rem))` | 16px |
| lg | `--drp-font-size-lg` | `calc(1.8 * var(--drp-rem))` | 18px |
| xl | `--drp-font-size-xl` | `calc(2.0 * var(--drp-rem))` | 20px |
| 2xl | `--drp-font-size-2xl` | `calc(2.4 * var(--drp-rem))` | 24px |

---

## Spacing Scale

| Name | Variable | Value | Pixels |
|------|----------|-------|--------|
| xs | `--drp-spacing-xs` | `calc(0.4 * var(--drp-rem))` | 4px |
| sm | `--drp-spacing-sm` | `calc(0.8 * var(--drp-rem))` | 8px |
| md | `--drp-spacing-md` | `calc(1.6 * var(--drp-rem))` | 16px |
| lg | `--drp-spacing-lg` | `calc(2.4 * var(--drp-rem))` | 24px |
| xl | `--drp-spacing-xl` | `calc(3.2 * var(--drp-rem))` | 32px |

---

## Notes

- All values are based on `--drp-rem: 10px` (default)
- The input metrics match web-multiselect's `--ms-input-*` (height 3.5×, font 1.4×, inline padding 1.2×)
- The base typography scale matches web-multiselect exactly
