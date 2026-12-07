/**
 * "Dec 6, 2026". One locale and time zone, so the server and the browser
 * print the same day and a date never shifts on hydration.
 */
export const formatDate = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
}).format;

/** Whether `later` falls on a later UTC day than `earlier`. */
export function isLaterDay(later: Date, earlier: Date) {
  return later.toISOString().slice(0, 10) > earlier.toISOString().slice(0, 10);
}
