import { exerciseById } from '../data/exercises'
import { activities, morningRoutine, sessions, week } from '../data/schedule'
import type { Prescription, Session, Track } from '../data/types'
import { weekdayIndex, type DateKey } from './dates'

export interface PlannedItem {
  key: string
  title: string
  detail: string
  /** Decides which picture to show: an exercise id or an activity id. */
  picture: string
  exerciseId?: string
  prescription?: Prescription
  sessionId?: string
  track?: Track
  time?: string
  note?: string
  logsRun?: boolean
  /** A session shown as one row. It is done when every child is done. */
  children?: PlannedItem[]
}

export interface ChoiceOption {
  sessionId: string
  title: string
  items: PlannedItem[]
}

export type SectionId = 'morning' | 'main' | 'mobility'

export interface PlannedSection {
  id: SectionId
  title: string
  subtitle?: string
  intro?: string
  items: PlannedItem[]
  options?: ChoiceOption[]
}

export interface RunLog {
  miles: number
  seconds: number
}

export interface SetLog {
  weight: number | null
  reps: number | null
}

/** Everything about one day. The plan is copied in, so later edits to it cannot rewrite history. */
export interface DayRecord {
  date: DateKey
  focus: string
  sections: PlannedSection[]
  checks: Record<string, true>
  /** The workout picked on a day that offers two. */
  choice?: string
  runs: Record<string, RunLog>
  lifts: Record<string, SetLog[]>
}

export function describe(p: Prescription): string {
  const amount = p.seconds !== undefined ? `${p.seconds} seconds` : p.reps
  return `${p.sets} x ${amount}${p.perSide ? ' each side' : ''}`
}

function sessionItems(session: Session): PlannedItem[] {
  return session.exercises.map((prescription) => ({
    key: `${session.id}/${prescription.exerciseId}`,
    title: exerciseById.get(prescription.exerciseId)?.name ?? prescription.exerciseId,
    detail: describe(prescription),
    picture: prescription.exerciseId,
    exerciseId: prescription.exerciseId,
    prescription,
    sessionId: session.id,
    track: session.track,
  }))
}

function sessionRow(session: Session, over: Partial<PlannedItem> = {}): PlannedItem {
  return {
    key: `session/${session.id}`,
    title: session.title,
    detail: `${session.exercises.length} movements`,
    picture: session.exercises[0].exerciseId,
    children: sessionItems(session),
    ...over,
  }
}

function morning(kind: 'qigong' | 'routine'): PlannedSection {
  const items =
    kind === 'qigong'
      ? [sessionRow(sessions.qigong, { detail: 'About 12 minutes, 8 movements' })]
      : morningRoutine.blocks.map((block): PlannedItem => {
          if (block.session) {
            return sessionRow(sessions[block.session], { title: block.title, time: block.time })
          }
          return { key: `block/${block.id}`, title: block.title, detail: '', time: block.time, picture: block.id }
        })
  return {
    id: 'morning',
    title: 'Morning',
    subtitle: kind === 'routine' ? `${morningRoutine.alarm} alarm` : undefined,
    intro: sessions.qigong.intro,
    items,
  }
}

export function buildDay(date: DateKey): DayRecord {
  const plan = week[weekdayIndex(date)]
  const main: PlannedSection = { id: 'main', title: 'Main session', items: [] }
  for (const entry of plan.main) {
    if (entry.type === 'session') {
      const session = sessions[entry.session]
      main.intro ??= session.intro
      main.subtitle ??= session.title
      main.items.push(...sessionItems(session))
    } else if (entry.type === 'choice') {
      main.options = entry.sessions.map((id) => ({
        sessionId: id,
        title: sessions[id].title,
        items: sessionItems(sessions[id]),
      }))
    } else {
      const { id, title, detail, note, track, logsRun } = activities[entry.activity]
      main.items.push({ key: `activity/${id}`, title, detail, note, track, logsRun, picture: id })
    }
  }
  const sections = [morning(plan.morning), main]
  if (plan.mobility) {
    const session = sessions[plan.mobility]
    sections.push({
      id: 'mobility',
      title: 'Mobility',
      subtitle: session.title,
      intro: session.intro,
      items: sessionItems(session),
    })
  }
  return { date, focus: plan.focus, sections, checks: {}, runs: {}, lifts: {} }
}

export const isDone = (day: DayRecord, item: PlannedItem): boolean =>
  item.children ? item.children.every((c) => isDone(day, c)) : day.checks[item.key] === true

/** The keys a check button writes: a session row stands for all its movements. */
export const checkKeys = (item: PlannedItem): string[] =>
  item.children ? item.children.flatMap(checkKeys) : [item.key]

/** The items on screen, with the picked workout filled in. */
export function visibleItems(day: DayRecord, section: PlannedSection, suggestion?: string): PlannedItem[] {
  if (!section.options) return section.items
  const picked = day.choice ?? suggestion
  const option = section.options.find((o) => o.sessionId === picked) ?? section.options[0]
  return [...option.items, ...section.items]
}

export function completion(day: DayRecord, suggestion?: string): { done: number; total: number } {
  const items = day.sections.flatMap((s) => visibleItems(day, s, suggestion))
  return { done: items.filter((i) => isDone(day, i)).length, total: items.length }
}
