import { visibleItems, type DayRecord, type PlannedItem, type SectionId } from './plan'

/** Seconds to get into position before a hold, and to change sides. */
export const READY = 5
export const SWITCH = 8
export const MOBILITY_MINUTES = 20

export type Phase = 'ready' | 'work' | 'switch'

export interface Timer {
  phase: Phase
  /** Clock time it ends. Counting down from this stays right when the phone locks or the app sleeps. */
  endsAt: number
  /** Milliseconds left, while paused. */
  paused?: number
}

export interface GuidedState {
  /** The movements this was started with. A different list means a different workout, so start over. */
  keys: string
  begun: boolean
  index: number
  /** Sets finished on the current movement. */
  sets: number
  side: 0 | 1
  timer: Timer | null
  results: Record<string, 'done' | 'skipped'>
  /** Optional whole-session timer. It never ends the session. */
  sessionEndsAt: number | null
  sessionRang: boolean
}

/** What a section walks through one at a time. */
export function guidedItems(day: DayRecord, section: SectionId, suggestion?: string): PlannedItem[] {
  const found = day.sections.find((s) => s.id === section)
  if (!found) return []
  const items = visibleItems(day, found, suggestion)
  if (section === 'morning') return items.flatMap((i) => i.children ?? [])
  // Walking is an all-day goal, so it only gets a step when it is the whole session.
  const withoutWalk = items.filter((i) => i.key !== 'activity/walk')
  return withoutWalk.length ? withoutWalk : items
}

export const keysOf = (items: PlannedItem[]) => items.map((i) => i.key).join(' ')

const fresh = { sets: 0, side: 0 as const, timer: null }

export function startGuided(day: DayRecord, items: PlannedItem[]): GuidedState {
  const next = items.findIndex((i) => !day.checks[i.key])
  return {
    ...fresh,
    keys: keysOf(items),
    begun: false,
    index: Math.max(0, next),
    results: {},
    sessionEndsAt: null,
    sessionRang: false,
  }
}

export const leave = (s: GuidedState, key: string, result: 'done' | 'skipped'): GuidedState => ({
  ...s,
  ...fresh,
  index: s.index + 1,
  results: { ...s.results, [key]: result },
})

export const back = (s: GuidedState): GuidedState => ({ ...s, ...fresh, index: Math.max(0, s.index - 1) })

export const startHold = (s: GuidedState, now: number): GuidedState => ({
  ...s,
  side: 0,
  timer: { phase: 'ready', endsAt: now + READY * 1000 },
})

export const timeLeft = (t: Timer, now: number): number => Math.max(0, t.paused ?? t.endsAt - now)

export function pause(s: GuidedState, now: number): GuidedState {
  if (!s.timer) return s
  const { phase, endsAt, paused } = s.timer
  return {
    ...s,
    timer: paused === undefined ? { phase, endsAt, paused: Math.max(0, endsAt - now) } : { phase, endsAt: now + paused },
  }
}

/**
 * Moves on when the running countdown has ended, or right away when `force` is set.
 * Changing sides is timed from when it is noticed, not from when the hold ended: if the phone
 * was locked, the second side waits for the person instead of running without them.
 */
export function advance(s: GuidedState, item: PlannedItem, now: number, force = false): GuidedState {
  const t = s.timer
  const seconds = item.prescription?.seconds
  if (!t || seconds === undefined) return s
  if (!force && (t.paused !== undefined || now < t.endsAt)) return s
  const work = { phase: 'work' as const, endsAt: now + seconds * 1000 }
  if (t.phase === 'ready') return { ...s, timer: work }
  if (t.phase === 'switch') return { ...s, side: 1, timer: work }
  if (item.prescription?.perSide && s.side === 0) {
    return { ...s, timer: { phase: 'switch', endsAt: now + SWITCH * 1000 } }
  }
  return { ...s, side: 0, sets: s.sets + 1, timer: null }
}
