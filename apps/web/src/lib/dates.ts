/** The person's own calendar date (`YYYY-MM-DD`), which decides what "today" means for them. */
export function localToday(now = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Milliseconds from `now` until the person's next calendar day begins, at local midnight. */
export function msUntilNextLocalDay(now = new Date()): number {
  // Built from local fields, so a day that daylight saving time shortens or lengthens is right.
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime();
}

export function nowIso(): string {
  return new Date().toISOString();
}

/** Adds days to an ISO calendar date, in UTC so the result never shifts with time zones. */
export function addDays(iso: string, days: number): string {
  return new Date(Date.parse(iso) + days * 86_400_000).toISOString().slice(0, 10);
}
