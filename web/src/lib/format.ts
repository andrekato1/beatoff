/** Dates are shown in UTC so everyone in the server reads the same deadline. */
export function formatDate(d: Date | null | undefined, withTime = false) {
  if (!d) return "Not set";
  const date = d.toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  if (!withTime) return date;
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  return `${date}, ${time} UTC`;
}

export function formatMonthYear(d: Date | null | undefined) {
  if (!d) return "";
  return d.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
}

export function formatDateRange(a: Date | null, b: Date | null) {
  if (!a && !b) return "Not scheduled";
  if (a && b) return `${formatDate(a)} – ${formatDate(b)}`;
  return formatDate(a ?? b);
}

export const score = (n: number | null | undefined) => (n === null || n === undefined ? "–" : n.toFixed(2));

/** Value for <input type="datetime-local"> in UTC. */
export function toInputUtc(d: Date | null | undefined) {
  if (!d) return "";
  return d.toISOString().slice(0, 16);
}

/** Parses a datetime-local value as UTC. Empty means unset. */
export function fromInputUtc(v: FormDataEntryValue | null): Date | null {
  if (typeof v !== "string" || !v.trim()) return null;
  const d = new Date(`${v}:00Z`.replace(/:00:00Z$/, ":00Z"));
  return Number.isNaN(d.getTime()) ? null : d;
}
