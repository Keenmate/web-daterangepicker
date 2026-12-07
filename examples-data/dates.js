// Dates for the example pages, anchored to today so a demo never goes stale.
// Every date is a local ISO date string (YYYY-MM-DD) — what the pickers' attributes take.

/** The local ISO date (YYYY-MM-DD) of a Date. */
export const getIsoDate = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/** Today at local midnight. */
export const getToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
};

/** The ISO date `days` from today (negative: in the past). */
export const getIsoDateFromToday = (days) => {
    const date = getToday();
    date.setDate(date.getDate() + days);
    return getIsoDate(date);
};

/** The first day of the current month, ISO. */
export const getMonthStartIsoDate = () => {
    const today = getToday();
    return getIsoDate(new Date(today.getFullYear(), today.getMonth(), 1));
};

/** The last day of the current month, ISO. */
export const getMonthEndIsoDate = () => {
    const today = getToday();
    return getIsoDate(new Date(today.getFullYear(), today.getMonth() + 1, 0));
};
