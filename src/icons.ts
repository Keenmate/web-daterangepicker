import { renderIcon, type RenderIconCallback } from '@keenmate/web-components-core';
import type { DateRangePickerIconName } from './types';

/**
 * web-daterangepicker's own icons by NAME — core `renderIcon`'s `defaults` (SPEC §12.33, rulebook C-CA-42). Each is a
 * glyph masked from its `--drp-icon-*` token in `currentColor` (`.drp__glyph--<name>` in the CSS; `closeMessage` is
 * the text `×`), so a theme keeps re-skinning them through the tokens; `el.icons` / `window.components.icons` (`'web-daterangepicker.<name>'` before
 * `'<name>'`) / the `renderIconCallback` hooks replace one by name (markup, a built-in name, icon-font classes, text).
 * None of the names is a core built-in name, so the hooks see them and an unmapped name keeps the drp glyph.
 */
export const DRP_ICONS: Readonly<Record<DateRangePickerIconName, string>> = Object.freeze({
    prevMonth: glyph('prevMonth'),
    nextMonth: glyph('nextMonth'),
    clearSelection: glyph('clearSelection'),
    calendar: glyph('calendar'),
    // The message × keeps its text look (a `×` in the button's font). Markup, so core uses it as is (a bare `×`
    // default would be resolved again — asked of the hooks as a name).
    closeMessage: '<span class="drp__glyph-text" aria-hidden="true">×</span>',
});

/** Every drp icon name (the `icons` row's keys). */
export const DRP_ICON_NAMES = Object.freeze(Object.keys(DRP_ICONS) as DateRangePickerIconName[]);

function glyph(name: DateRangePickerIconName): string {
    return `<span class="drp__glyph drp__glyph--${name}" aria-hidden="true"></span>`;
}

/** One of drp's own icons by name, resolved through core `renderIcon` (maps → built-in → hooks → {@link DRP_ICONS}). */
export function drpIcon(name: DateRangePickerIconName, host: Element | null, renderIconCallback?: RenderIconCallback | null): string {
    return renderIcon(name, {
        prefix: 'drp',
        host,
        ...(renderIconCallback !== undefined ? { renderIconCallback } : {}),
        defaults: DRP_ICONS,
    });
}

/** The markup of an icon slot: a `data-drp-icon` span (so {@link repaintIconSlots} finds it again) holding the icon. */
export function drpIconSlot(name: DateRangePickerIconName, host: Element | null, renderIconCallback?: RenderIconCallback | null): string {
    return `<span class="drp__icon-slot" data-drp-icon="${name}" aria-hidden="true">${drpIcon(name, host, renderIconCallback)}</span>`;
}

/** Re-render every `data-drp-icon` slot under `root` in place (the `iconsChanged()` path). */
export function repaintIconSlots(root: ParentNode | null | undefined, host: Element | null, renderIconCallback?: RenderIconCallback | null): void {
    root?.querySelectorAll<HTMLElement>('[data-drp-icon]').forEach((slot) => {
        slot.innerHTML = drpIcon(slot.dataset.drpIcon as DateRangePickerIconName, host, renderIconCallback);
    });
}
