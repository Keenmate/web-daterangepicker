// The theming page's shared demo data: every themed calendar shows the same content — emoji event
// badges, disabled holidays, weekday / weekend price badges and rich HTML tooltips on the events —
// so the themes can be compared on identical days. Dates sit around today.
import { getIsoDate, getIsoDateFromToday } from './dates.js';

// Events stay clickable (badgeClass 'event'); holidays are disabled (badgeClass 'holiday').
const SPECIAL_DATES = [
    { days: -7, badgeText: '🎂', badgeClass: 'event', badgeTooltip: 'Birthday', tooltip: '<strong>Birthday 🎂</strong><br>🎁 Bring cake<br>📍 Kitchen<br>👥 Whole team' },
    { days: -3, badgeText: '☕', badgeClass: 'event', badgeTooltip: 'Coffee meeting', tooltip: '<strong>Coffee Meeting ☕</strong><br>⏰ 10:00 – 11:00 AM<br>📍 Stairwell Café<br>👥 With marketing' },
    { days: 2, badgeText: '🎉', badgeClass: 'event', badgeTooltip: 'Team celebration', tooltip: '<strong>Team Celebration 🎉</strong><br>⏰ 4:00 – 6:00 PM<br>📍 Rooftop<br>🍕 Pizza & drinks' },
    { days: 5, badgeText: '🎄', badgeClass: 'holiday', badgeTooltip: 'Public holiday (office closed)', isDayDisabled: true },
    { days: 11, badgeText: '🎤', badgeClass: 'event', badgeTooltip: 'Karaoke night', tooltip: '<strong>Karaoke Night 🎤</strong><br>⏰ 7:00 PM onwards<br>📍 Sound Garden<br>🎶 BYO playlist' },
    { days: 17, badgeText: '🥳', badgeClass: 'holiday', badgeTooltip: 'Company off-day', isDayDisabled: true },
    { days: 23, badgeText: '🎬', badgeClass: 'event', badgeTooltip: 'Movie screening', tooltip: '<strong>Movie Screening 🎬</strong><br>⏰ 8:00 PM<br>📍 Auditorium B<br>🍿 Snacks provided' },
].map(({ days, ...entry }) => ({ date: getIsoDateFromToday(days), ...entry }));

const SPECIAL_DATE_KEYS = new Set(SPECIAL_DATES.map((entry) => entry.date));
const RICH_TOOLTIPS = Object.fromEntries(SPECIAL_DATES.filter((entry) => entry.tooltip).map((entry) => [entry.date, entry.tooltip]));

// Into each picker's shadow root; the --drp-message-* tokens keep the badges readable on light
// and dark themes alike.
const RICH_DEMO_STYLES = `
  .drp__badge-cell.event { background-color: var(--drp-message-info-border) !important; color: var(--drp-message-info-color) !important; font-weight: 600; }
  .drp__badge-cell.holiday { background-color: var(--drp-message-danger-border) !important; color: var(--drp-message-danger-color) !important; font-weight: 600; }
  .drp__badge-cell.price-high { background-color: var(--drp-message-danger-border) !important; color: var(--drp-message-danger-color) !important; font-size: 0.65rem; font-weight: 600; }
  .drp__badge-cell.price-low { background-color: var(--drp-message-success-border) !important; color: var(--drp-message-success-color) !important; font-size: 0.65rem; font-weight: 600; }
`;

/** Give a picker the shared demo data: special dates, price badges, HTML tooltips. */
export function attachRichDemo(picker) {
    picker.getCustomStylesCallback = () => RICH_DEMO_STYLES;
    picker.specialDates = SPECIAL_DATES;

    // Weekday / weekend prices on every other day (specialDates win anyway).
    picker.getDateMetadataCallback = ({ date }) => {
        if (SPECIAL_DATE_KEYS.has(getIsoDate(date))) return null;
        const isWeekend = date.getDay() === 0 || date.getDay() === 6;
        const price = isWeekend ? 220 : 150;
        return {
            badgeText: `$${price}`,
            badgeClass: isWeekend ? 'price-high' : 'price-low',
            badgeTooltip: `${isWeekend ? 'Weekend' : 'Weekday'} rate: $${price}/night`,
        };
    };

    // A rich HTML tooltip on the event days.
    picker.getDayTooltipCallback = (data) => RICH_TOOLTIPS[data.dateString] || null;
}
