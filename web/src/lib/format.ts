/** Dates are shown in UTC so everyone in the server reads the same deadline. */
export function formatDate(d: Date | null | undefined, withTime = false) {
  if (!d) return "Not set";
  const date = d.toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  if (!withTime) return date;
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  return `${date}, ${time} UTC`;
}

/** A date as month and year in UTC, or an empty string. */
export function formatMonthYear(d: Date | null | undefined) {
  if (!d) return "";
  return d.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
}

/** Two dates as a range, one date if the other is missing, or “Not scheduled”. */
export function formatDateRange(a: Date | null, b: Date | null) {
  if (!a && !b) return "Not scheduled";
  if (a && b) return `${formatDate(a)} – ${formatDate(b)}`;
  return formatDate(a ?? b);
}

/** A score to two decimals, or a dash when there is none. */
export const score = (n: number | null | undefined) => (n === null || n === undefined ? "–" : n.toFixed(2));

/** Value for <input type="datetime-local"> in UTC. */
export function toInputUtc(d: Date | null | undefined) {
  if (!d) return "";
  return d.toISOString().slice(0, 16);
}

// What <input type="datetime-local"> sends: minutes, optionally seconds and milliseconds.
const DATETIME_LOCAL = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(:\d{2}(?:\.\d{1,3})?)?$/;

/** Parses a datetime-local value as UTC: null when missing or empty, "invalid" when it isn't a real date and time. */
export function fromInputUtc(v: FormDataEntryValue | null): Date | null | "invalid" {
  if (v === null || (typeof v === "string" && !v.trim())) return null;
  if (typeof v !== "string") return "invalid";
  const m = DATETIME_LOCAL.exec(v.trim());
  if (!m) return "invalid";
  const d = new Date(`${m[1]}${m[2] ?? ":00"}Z`);
  // Date rolls impossible values over (30 February becomes 2 March), so check nothing moved.
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(m[1]) ? d : "invalid";
}
