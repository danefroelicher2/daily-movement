import { useSyncExternalStore } from 'react'
import { addDays, todayKey, type DateKey } from './dates'
import * as db from './db'
import type { GuidedState } from './guided'
import { buildDay, type DayRecord, type RunLog, type SetLog } from './plan'

export interface Settings {
  sound: boolean
  theme: 'system' | 'light' | 'dark'
  safetySeen: boolean
}

export const defaultSettings: Settings = { sound: true, theme: 'system', safetySeen: false }

export interface AppState {
  ready: boolean
  days: ReadonlyMap<DateKey, DayRecord>
  settings: Settings
  /** Guided sessions left midway, by "date/section". */
  guided: Record<string, GuidedState>
  error: string | null
}

let state: AppState = { ready: false, days: new Map(), settings: defaultSettings, guided: {}, error: null }
const listeners = new Set<() => void>()

function set(next: Partial<AppState>) {
  state = { ...state, ...next }
  for (const l of listeners) l()
}

export const getState = () => state

export const useApp = (): AppState =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )

// Writes run one after another, so two quick taps cannot land out of order.
let queue: Promise<unknown> = Promise.resolve()

function persist(work: () => Promise<void>) {
  queue = queue.then(work).then(
    () => {
      if (state.error) set({ error: null })
    },
    () => set({ error: 'Your last change could not be saved on this device. Check free storage, then try again.' }),
  )
}

export async function load() {
  try {
    const { days, kv } = await db.loadAll()
    // A session left midway is worth resuming for a few days, not forever.
    const oldest = addDays(todayKey(), -7)
    const guided = Object.entries((kv.guided as Record<string, GuidedState> | undefined) ?? {})
    set({
      ready: true,
      days: new Map(days.map((d) => [d.date, d])),
      settings: { ...defaultSettings, ...(kv.settings as Partial<Settings> | undefined) },
      guided: Object.fromEntries(guided.filter(([id]) => id >= oldest)),
    })
  } catch {
    set({
      ready: true,
      error: 'Storage is not available, so nothing will be saved. Private browsing can cause this.',
    })
  }
}

function putDay(day: DayRecord) {
  set({ days: new Map(state.days).set(day.date, day) })
  persist(() => db.saveDay(day))
}

/** Copies the plan into the record the first time a day is opened. */
export function openDay(date: DateKey): DayRecord {
  const existing = state.days.get(date)
  if (existing) return existing
  const day = buildDay(date)
  putDay(day)
  return day
}

export function setChecked(date: DateKey, keys: string[], done: boolean, choice?: string) {
  const day = openDay(date)
  const checks = { ...day.checks }
  for (const key of keys) {
    if (done) checks[key] = true
    else delete checks[key]
  }
  putDay({ ...day, checks, choice: choice ?? day.choice })
}

export const setChoice = (date: DateKey, choice: string) => putDay({ ...openDay(date), choice })

/** Saving a run also checks it off. Removing the log leaves the check alone. */
export function setRun(date: DateKey, key: string, log: RunLog | null) {
  const day = openDay(date)
  const runs = { ...day.runs }
  if (log) runs[key] = log
  else delete runs[key]
  putDay({ ...day, runs, checks: log ? { ...day.checks, [key]: true } : day.checks })
}

export function setLift(date: DateKey, exerciseId: string, sets: SetLog[]) {
  const day = openDay(date)
  const lifts = { ...day.lifts }
  if (sets.some((s) => s.weight !== null || s.reps !== null)) lifts[exerciseId] = sets
  else delete lifts[exerciseId]
  putDay({ ...day, lifts })
}

export function setSettings(change: Partial<Settings>) {
  const settings = { ...state.settings, ...change }
  set({ settings })
  persist(() => db.saveValue('settings', settings))
}

export function setGuided(id: string, value: GuidedState | null) {
  const guided = { ...state.guided }
  if (value) guided[id] = value
  else delete guided[id]
  set({ guided })
  persist(() => db.saveValue('guided', guided))
}

export async function replaceEverything(days: DayRecord[], settings: Settings) {
  await queue
  await db.replaceAll(days, { settings })
  set({ days: new Map(days.map((d) => [d.date, d])), settings, guided: {}, error: null })
}

/** Resolves when everything changed so far is on disk. */
export const settled = () => queue
