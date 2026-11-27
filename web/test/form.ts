/** Builds FormData the way a browser would post it. Arrays become repeated fields. */
export function form(fields: Record<string, string | string[] | undefined> = {}) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) continue;
    for (const v of Array.isArray(value) ? value : [value]) fd.append(key, v);
  }
  return fd;
}
