import { isDateKey, todayKey, type DateKey } from './dates'
import type { DayRecord } from './plan'
import { defaultSettings, type Settings, type Vote, type Votes } from './store'

const APP = 'daily-movement'
const VERSION = 1

export interface Backup {
  days: DayRecord[]
  settings: Settings
  votes: Votes
}

export const backupName = (today: DateKey = todayKey()) => `daily-movement-${today}.json`

export function exportBackup(days: Iterable<DayRecord>, settings: Settings, votes: Votes = {}): string {
  const sorted = [...days].sort((a, b) => (a.date < b.date ? -1 : 1))
  return JSON.stringify({ app: APP, version: VERSION, exportedAt: new Date().toISOString(), settings, votes, days: sorted })
}

type Shape = Record<string, unknown>
const isObject = (v: unknown): v is Shape => typeof v === 'object' && v !== null && !Array.isArray(v)
const isText = (v: unknown): v is string => typeof v === 'string'
const isPositive = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0
const isAmount = (v: unknown) => v === null || (typeof v === 'number' && Number.isFinite(v) && v >= 0)
const listOf = (v: unknown, ok: (item: unknown) => boolean) => Array.isArray(v) && v.every(ok)
const valuesOf = (v: unknown, ok: (item: unknown) => boolean) => isObject(v) && Object.values(v).every(ok)
const optional = (v: unknown, ok: (item: unknown) => boolean) => v === undefined || ok(v)

const isItem = (v: unknown): boolean =>
  isObject(v) &&
  [v.key, v.title, v.detail, v.picture].every(isText) &&
  [v.exerciseId, v.sessionId, v.track, v.time, v.note].every((t) => optional(t, isText)) &&
  optional(v.prescription, (p) => isObject(p) && isText(p.exerciseId) && isPositive(p.sets)) &&
  optional(v.children, (c) => listOf(c, isItem) && (c as unknown[]).length > 0)

const isOption = (v: unknown) => isObject(v) && isText(v.sessionId) && isText(v.title) && listOf(v.items, isItem)

const isSection = (v: unknown) =>
  isObject(v) &&
  ['morning', 'main', 'mobility'].includes(v.id as string) &&
  isText(v.title) &&
  [v.subtitle, v.intro].every((t) => optional(t, isText)) &&
  listOf(v.items, isItem) &&
  optional(v.options, (o) => listOf(o, isOption) && (o as unknown[]).length > 0)

const isDay = (v: unknown): v is DayRecord =>
  isObject(v) &&
  isDateKey(v.date) &&
  isText(v.focus) &&
  listOf(v.sections, isSection) &&
  valuesOf(v.checks, (c) => c === true) &&
  optional(v.choice, isText) &&
  valuesOf(v.runs, (r) => isObject(r) && isPositive(r.miles) && isPositive(r.seconds)) &&
  valuesOf(v.lifts, (sets) => listOf(sets, (s) => isObject(s) && isAmount(s.weight) && isAmount(s.reps)))

/** Throws a message meant for the screen. The caller replaces nothing until this has passed. */
export function parseBackup(text: string): Backup {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('This file is not readable as a Daily Movement backup.')
  }
  if (!isObject(data) || data.app !== APP) throw new Error('This file is not a Daily Movement backup.')
  if (data.version !== VERSION) throw new Error('This backup was made by a different version of the app.')
  if (!Array.isArray(data.days)) throw new Error('This backup has no history in it.')
  const days = data.days as unknown[]
  const bad = days.findIndex((d) => !isDay(d))
  if (bad >= 0) {
    const date = isObject(days[bad]) && isText(days[bad].date) ? days[bad].date : `entry ${bad + 1}`
    throw new Error(`This backup is damaged at ${date}, so nothing was imported.`)
  }
  if (new Set((days as DayRecord[]).map((d) => d.date)).size !== days.length) {
    throw new Error('This backup lists the same day twice, so nothing was imported.')
  }
  // Backups made before likes existed have none.
  const votes = data.votes ?? {}
  if (!valuesOf(votes, (v) => v === 'like' || v === 'dislike')) {
    throw new Error('The likes in this backup are damaged, so nothing was imported.')
  }
  const s = isObject(data.settings) ? data.settings : {}
  return {
    days: days as DayRecord[],
    votes: votes as Record<string, Vote>,
    settings: {
      sound: typeof s.sound === 'boolean' ? s.sound : defaultSettings.sound,
      theme: s.theme === 'light' || s.theme === 'dark' ? s.theme : 'system',
      // Whoever is importing has already seen the note on this device.
      safetySeen: true,
    },
  }
}
