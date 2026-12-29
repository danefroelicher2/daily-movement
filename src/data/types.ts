export type Category = 'qigong' | 'push' | 'pull' | 'legs' | 'core' | 'mobility' | 'ankles' | 'plyometrics'

export interface Exercise {
  id: string
  name: string
  category: Category
  helps: string
  setup: string
  steps: string[]
  cue: string
  mistake: string
  easier: string
  /** Only for moves with a skill progression. */
  harder?: string
  /** Extra line shown prominently, such as a reason to stop. */
  caution?: string
}

/** What to do for one exercise. Give either reps or seconds. */
export interface Prescription {
  exerciseId: string
  sets: number
  reps?: string
  seconds?: number
  /** True when every set is done on the left and on the right. */
  perSide?: boolean
}

/** What a finished session counts toward on the Progress screen. */
export type Track = 'qigong' | 'mobility' | 'lifting' | 'plyometrics' | 'run'

export interface Session {
  id: string
  title: string
  track: Exclude<Track, 'run'>
  /** Shown before the first exercise. */
  intro?: string
  exercises: Prescription[]
}

export interface Activity {
  id: string
  title: string
  detail: string
  note?: string
  track?: 'run'
  /** Show distance and time fields. */
  logsRun?: boolean
}

export type MainEntry =
  | { type: 'session'; session: string }
  | { type: 'choice'; sessions: string[] }
  | { type: 'activity'; activity: string }

export interface DayPlan {
  focus: string
  morning: 'qigong' | 'routine'
  main: MainEntry[]
  mobility: string | null
}
