import type { Track } from '../data/types'
import { addDays, weekOf, type DateKey } from './dates'
import { isDone, type DayRecord, type PlannedItem, type RunLog, type SetLog } from './plan'

export type Days = ReadonlyMap<DateKey, DayRecord>

const SESSION_DONE = 0.8

/** Every single item of a day, with session rows opened up and both workout options included. */
function allItems(day: DayRecord): PlannedItem[] {
  return day.sections.flatMap((s) =>
    [...s.items, ...(s.options ?? []).flatMap((o) => o.items)].flatMap((i) => i.children ?? [i]),
  )
}

/** Sessions of one kind that reached 80 percent that day. */
export function sessionsDone(day: DayRecord, track: Track): number {
  const groups = new Map<string, PlannedItem[]>()
  for (const item of allItems(day)) {
    if (item.track !== track || !item.sessionId) continue
    groups.set(item.sessionId, [...(groups.get(item.sessionId) ?? []), item])
  }
  return [...groups.values()].filter(
    (items) => items.filter((i) => isDone(day, i)).length / items.length >= SESSION_DONE,
  ).length
}

export const runsDone = (day: DayRecord): number =>
  allItems(day).filter((i) => i.track === 'run' && isDone(day, i)).length

export function weekTotals(days: Days, anyDay: DateKey) {
  const records = weekOf(anyDay).flatMap((key) => days.get(key) ?? [])
  const sum = (count: (d: DayRecord) => number) => records.reduce((n, d) => n + count(d), 0)
  return {
    mobility: sum((d) => sessionsDone(d, 'mobility')),
    run: sum(runsDone),
    lifting: sum((d) => sessionsDone(d, 'lifting')),
    plyometrics: sum((d) => sessionsDone(d, 'plyometrics')),
  }
}

export function qigongDone(day: DayRecord | undefined): boolean {
  if (!day) return false
  const moves = allItems(day).filter((i) => i.track === 'qigong')
  return moves.length > 0 && moves.every((i) => isDone(day, i))
}

/** Today only ever adds to the streak: it cannot break it until the day is over. */
export function qigongStreak(days: Days, today: DateKey): number {
  let streak = qigongDone(days.get(today)) ? 1 : 0
  for (let key = addDays(today, -1); qigongDone(days.get(key)); key = addDays(key, -1)) streak++
  return streak
}

/** On a day with two workouts, the one not done last time. */
export function suggestedChoice(days: Days, day: DayRecord): string | undefined {
  const options = day.sections.find((s) => s.options)?.options?.map((o) => o.sessionId)
  if (!options) return undefined
  const earlier = [...days.values()].filter((d) => d.date < day.date).sort((a, b) => (a.date < b.date ? 1 : -1))
  for (const past of earlier) {
    const count = (id: string) => Object.keys(past.checks).filter((k) => k.startsWith(`${id}/`)).length
    const last = options.reduce((a, b) => (count(b) > count(a) ? b : a))
    if (count(last) > 0) return options.find((id) => id !== last)
  }
  return options[0]
}

export interface RunEntry extends RunLog {
  date: DateKey
  key: string
  title: string
}

/** Oldest first. */
export function runHistory(days: Days): RunEntry[] {
  return [...days.values()]
    .flatMap((d) =>
      Object.entries(d.runs).map(([key, log]) => ({
        ...log,
        date: d.date,
        key,
        title: allItems(d).find((i) => i.key === key)?.title ?? 'Run',
      })),
    )
    .sort((a, b) => (a.date < b.date ? -1 : 1))
}

export const secondsPerMile = (log: RunLog): number => log.seconds / log.miles

export function lastLift(
  days: Days,
  exerciseId: string,
  before: DateKey,
): { date: DateKey; sets: SetLog[] } | undefined {
  let found: { date: DateKey; sets: SetLog[] } | undefined
  for (const d of days.values()) {
    const sets = d.lifts[exerciseId]
    if (sets?.length && d.date < before && (!found || d.date > found.date)) found = { date: d.date, sets }
  }
  return found
}

export function clock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
}
