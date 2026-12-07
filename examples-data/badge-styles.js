// Badge-cell CSS the badges & tooltips demos share. A picker's day cells live in its shadow root,
// so each demo hands these to the picker through getCustomStylesCallback. Colours are the
// picker's own --drp-message-* tokens, so they follow light / dark mode.

const getToneRule = (selector, tone) => `
  ${selector} {
    background-color: var(--drp-message-${tone}-border) !important;
    color: var(--drp-message-${tone}-color) !important;
    border: 1px solid color-mix(in srgb, var(--drp-message-${tone}-color) 40%, transparent) !important;
    font-weight: 600;
  }`;

/** `holiday` (red) and `event` (blue) badge cells. */
export const EVENT_BADGE_STYLES = getToneRule('.drp__badge-cell.holiday', 'danger') + getToneRule('.drp__badge-cell.event', 'info');

/** `price-high` (red), `price-medium` (amber) and `price-low` (green) badge cells. */
export const PRICE_BADGE_STYLES = getToneRule('.drp__badge-cell.price-high', 'danger')
    + getToneRule('.drp__badge-cell.price-medium', 'warning')
    + getToneRule('.drp__badge-cell.price-low', 'success');
