/**
 * Dates are stored as local calendar dates (YYYY-MM-DD). Nothing here may use
 * toISOString: it converts to UTC, which files a late evening on the next day.
 */
export type DateKey = string

const pad = (n: number) => String(n).padStart(2, '0')

export const toKey = (d: Date): DateKey => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const todayKey = (now: Date = new Date()): DateKey => toKey(now)

/** Noon, so adding days never trips over a daylight saving change. */
export function fromKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d, 12)
}

export function isDateKey(value: unknown): value is DateKey {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && toKey(fromKey(value)) === value
}

export function addDays(key: DateKey, days: number): DateKey {
  const d = fromKey(key)
  d.setDate(d.getDate() + days)
  return toKey(d)
}

/** Monday is 0, Sunday is 6. */
export const weekdayIndex = (key: DateKey): number => (fromKey(key).getDay() + 6) % 7

export const weekStart = (key: DateKey): DateKey => addDays(key, -weekdayIndex(key))

export const weekOf = (key: DateKey): DateKey[] => {
  const start = weekStart(key)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export const format = (key: DateKey, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat('en-US', options).format(fromKey(key))
