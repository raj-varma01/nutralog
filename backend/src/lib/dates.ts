/** Dates are handled as calendar days, stored as UTC midnight of the YYYY-MM-DD the client sends. */
export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseDay(value: string): Date {
  const d = new Date(`${value}T00:00:00.000Z`);
  if (!DATE_RE.test(value) || Number.isNaN(d.getTime())) {
    throw new Error(`Invalid date: ${value}`);
  }
  return d;
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getTime() + n * 86_400_000);
}

export function toDayString(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function todayUTC(): Date {
  return parseDay(toDayString(new Date()));
}
