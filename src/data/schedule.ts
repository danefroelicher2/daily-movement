import type { Activity, DayPlan, Prescription, Session } from './types'

const reps = (exerciseId: string, sets: number, count: string | number): Prescription => ({
  exerciseId,
  sets,
  reps: String(count),
})
const hold = (exerciseId: string, sets: number, seconds: number): Prescription => ({
  exerciseId,
  sets,
  seconds,
})
const eachSide = (p: Prescription): Prescription => ({ ...p, perSide: true })

/** The 7:05 to 8:10 routine used on Wednesday, Thursday and Friday. */
export const morningRoutine = {
  alarm: '7:05',
  blocks: [
    { id: 'spa', time: '7:05-7:25', title: 'Spa time' },
    { id: 'qigong', time: '7:25-7:45', title: 'Walk outside and Qigong', session: 'qigong' },
    { id: 'reflection', time: '7:45-8:10', title: 'Philosophy, gratitude, affirmations' },
  ],
}

export const sessions: Record<string, Session> = {
  qigong: {
    id: 'qigong',
    title: 'Qigong',
    track: 'qigong',
    intro: 'About 12 minutes, after a 5-minute walk.',
    exercises: [
      reps('hold-up-sky', 1, 6),
      eachSide(reps('draw-the-bow', 1, 6)),
      eachSide(reps('separate-heaven-earth', 1, 6)),
      eachSide(reps('look-back', 1, 6)),
      eachSide(reps('sway-head-tail', 1, 6)),
      reps('hands-down-legs', 1, 6),
      eachSide(reps('punch-steady-gaze', 1, 6)),
      reps('rise-drop-heels', 1, 6),
    ],
  },
  'back-core-a': {
    id: 'back-core-a',
    title: 'Back + core A',
    track: 'mobility',
    exercises: [
      reps('cat-cow', 2, 8),
      eachSide(reps('bird-dog', 2, 8)),
      eachSide(reps('dead-bug', 2, 8)),
      eachSide(hold('side-plank', 2, 20)),
    ],
  },
  'back-core-b': {
    id: 'back-core-b',
    title: 'Back + core B',
    track: 'mobility',
    exercises: [
      eachSide(reps('open-book', 2, 8)),
      reps('glute-bridge', 2, 12),
      eachSide(reps('bird-dog', 2, 8)),
      reps('wall-slide', 2, 10),
      eachSide(reps('band-external-rotation', 2, 12)),
    ],
  },
  'ankles-hips-a': {
    id: 'ankles-hips-a',
    title: 'Ankles + hips A',
    track: 'mobility',
    exercises: [
      eachSide(reps('knee-to-wall', 2, 10)),
      eachSide(reps('hip-switch-90-90', 2, 8)),
      eachSide(hold('half-kneeling-hip-flexor', 2, 30)),
      eachSide(hold('bent-knee-calf-stretch', 2, 30)),
      eachSide(reps('single-leg-calf-raise', 2, 10)),
    ],
  },
  'ankles-hips-b': {
    id: 'ankles-hips-b',
    title: 'Ankles + hips B',
    track: 'mobility',
    exercises: [
      eachSide(reps('ankle-circles', 1, '8 circles each direction,')),
      hold('supported-squat-hold', 2, 20),
      eachSide(hold('figure-four', 2, 30)),
      eachSide(hold('hamstring-stretch', 2, 30)),
      eachSide(hold('straight-knee-calf-stretch', 2, 30)),
      reps('tibialis-raise', 2, '12-15'),
    ],
  },
  legs: {
    id: 'legs',
    title: 'Legs',
    track: 'lifting',
    exercises: [
      reps('goblet-squat', 3, '8-10'),
      reps('romanian-deadlift', 3, '8-10'),
      eachSide(reps('reverse-lunge', 3, 8)),
      reps('hamstring-curl', 2, '10-12'),
    ],
  },
  calisthenics: {
    id: 'calisthenics',
    title: 'Calisthenics',
    track: 'lifting',
    exercises: [
      reps('pull-up', 3, '4-8'),
      reps('push-up', 3, '8-15'),
      reps('pike-push-up', 3, '5-10'),
      reps('inverted-row', 3, '8-12'),
      hold('hollow-hold', 3, 20),
      hold('dead-hang', 2, 20),
    ],
  },
  'shoulders-arms': {
    id: 'shoulders-arms',
    title: 'Shoulders + arms',
    track: 'lifting',
    exercises: [
      reps('dumbbell-shoulder-press', 3, '8-10'),
      reps('lateral-raise', 3, '12-15'),
      reps('rear-delt-fly', 3, '12-15'),
      reps('dumbbell-curl', 3, '10-12'),
      reps('triceps-pushdown', 3, '10-12'),
    ],
  },
  'chest-back': {
    id: 'chest-back',
    title: 'Chest + back',
    track: 'lifting',
    exercises: [
      reps('dumbbell-bench-press', 3, '8-10'),
      reps('chest-supported-row', 3, '8-10'),
      reps('incline-dumbbell-press', 2, '10-12'),
      reps('lat-pulldown', 3, '10-12'),
      reps('face-pull', 2, '12-15'),
    ],
  },
  plyometrics: {
    id: 'plyometrics',
    title: 'Plyometrics',
    track: 'plyometrics',
    intro: 'After 5 minutes of light movement. Stay springy and stop before getting tired.',
    exercises: [
      reps('pogo-hop', 2, 15),
      hold('skip', 2, 20),
      eachSide(reps('lateral-bound', 2, 5)),
      reps('squat-jump', 2, 5),
    ],
  },
}

export const activities: Record<string, Activity> = {
  walk: { id: 'walk', title: 'Walking', detail: '10k step goal' },
  'hard-run': {
    id: 'hard-run',
    title: 'Hard run',
    detail: '3+ miles, log distance and time',
    track: 'run',
    logsRun: true,
  },
  'zone-2-run': {
    id: 'zone-2-run',
    title: 'Zone 2 run',
    detail: 'Log distance and time',
    note: 'Easy pace. You should be able to speak in full sentences.',
    track: 'run',
    logsRun: true,
  },
  basketball: { id: 'basketball', title: 'Basketball', detail: 'Counts as one run', track: 'run' },
}

/** Monday first. */
export const week: DayPlan[] = [
  { focus: 'Rest', morning: 'qigong', main: [{ type: 'activity', activity: 'walk' }], mobility: null },
  {
    focus: 'Legs',
    morning: 'qigong',
    main: [
      { type: 'session', session: 'legs' },
      { type: 'activity', activity: 'walk' },
    ],
    mobility: 'ankles-hips-a',
  },
  {
    focus: 'Upper body calisthenics',
    morning: 'routine',
    main: [{ type: 'session', session: 'calisthenics' }],
    mobility: 'back-core-a',
  },
  {
    focus: 'Hard run',
    morning: 'routine',
    main: [{ type: 'activity', activity: 'hard-run' }],
    mobility: 'ankles-hips-b',
  },
  {
    focus: 'Upper body weights',
    morning: 'routine',
    main: [{ type: 'choice', sessions: ['shoulders-arms', 'chest-back'] }],
    mobility: 'back-core-b',
  },
  {
    focus: 'Aerobic',
    morning: 'qigong',
    main: [{ type: 'activity', activity: 'zone-2-run' }],
    mobility: null,
  },
  {
    focus: 'Basketball',
    morning: 'qigong',
    main: [
      { type: 'session', session: 'plyometrics' },
      { type: 'activity', activity: 'basketball' },
    ],
    mobility: null,
  },
]

/** Sessions or runs per week, shown on the Progress screen. */
export const weeklyTargets = { mobility: 4, run: 3, lifting: 3, plyometrics: 1 }
