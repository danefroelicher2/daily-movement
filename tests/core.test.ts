import { afterEach, describe, expect, it } from 'vitest'
import { categories, exerciseById, exercises, inCategory } from '../src/data/exercises'
import { activities, sessions, week, weeklyTargets } from '../src/data/schedule'
import { addDays, isDateKey, todayKey, weekdayIndex, weekOf } from '../src/lib/dates'
import { nextOpen, tally } from '../src/lib/explore'
import { buildDay, checkKeys, completion, visibleItems, type DayRecord } from '../src/lib/plan'
import { lastLift, qigongStreak, runHistory, suggestedChoice, weekTotals } from '../src/lib/progress'

const MONDAY = '2026-12-28'

function day(date: string, sessionShare: Record<string, number> = {}, keys: string[] = []): DayRecord {
  const record = buildDay(date)
  for (const [id, count] of Object.entries(sessionShare)) {
    for (const p of sessions[id].exercises.slice(0, count)) record.checks[`${id}/${p.exerciseId}`] = true
  }
  for (const key of keys) record.checks[key] = true
  return record
}
const map = (...records: DayRecord[]) => new Map(records.map((d) => [d.date, d]))

describe('plan data', () => {
  it('has an exercise for every id used in a session', () => {
    for (const session of Object.values(sessions)) {
      for (const p of session.exercises) {
        expect(exerciseById.has(p.exerciseId), `${session.id}: ${p.exerciseId}`).toBe(true)
        expect((p.reps === undefined) !== (p.seconds === undefined), p.exerciseId).toBe(true)
      }
    }
  })
  it('only schedules sessions and activities that exist', () => {
    for (const plan of week) {
      if (plan.mobility) expect(sessions[plan.mobility]).toBeDefined()
      for (const e of plan.main) {
        if (e.type === 'session') expect(sessions[e.session]).toBeDefined()
        if (e.type === 'activity') expect(activities[e.activity]).toBeDefined()
        if (e.type === 'choice') for (const id of e.sessions) expect(sessions[id]).toBeDefined()
      }
    }
  })
  it('has unique ids and complete guide text for every exercise', () => {
    expect(exerciseById.size).toBe(exercises.length)
    for (const e of exercises) {
      for (const text of [e.name, e.helps, e.setup, e.cue, e.mistake, e.easier, ...e.steps]) {
        expect(text.trim(), e.id).not.toBe('')
      }
      expect(e.steps.length, e.id).toBeGreaterThan(0)
    }
    for (const p of sessions.calisthenics.exercises) expect(exerciseById.get(p.exerciseId)?.harder).toBeTruthy()
  })
})

describe('explore', () => {
  const list = inCategory('push')
  it('puts every movement in exactly one type', () => {
    expect(categories.flatMap(inCategory)).toHaveLength(exercises.length)
    for (const c of categories) expect(inCategory(c).length, c).toBeGreaterThan(8)
  })
  it('goes on in the listed order, then back round to the ones passed over', () => {
    expect(nextOpen(list, {})).toBe(list[0])
    expect(nextOpen(list, { [list[1].id]: 'like' }, list[0].id)).toBe(list[2])
    expect(nextOpen(list, {}, list.at(-1)!.id)).toBe(list[0])
    const allButOne = Object.fromEntries(list.slice(1).map((e) => [e.id, 'dislike' as const]))
    expect(nextOpen(list, allButOne, list[0].id)).toBeUndefined()
    expect(nextOpen(list, allButOne)).toBe(list[0])
  })
  it('counts only this type', () => {
    expect(tally(list, { [list[0].id]: 'like', [list[1].id]: 'dislike', plank: 'like' })).toEqual({
      total: list.length,
      judged: 2,
      liked: 1,
    })
  })
})

describe('local dates', () => {
  const zone = process.env.TZ
  afterEach(() => {
    process.env.TZ = zone
  })
  it.each(['America/Los_Angeles', 'America/New_York', 'Asia/Tokyo', 'Pacific/Kiritimati'])(
    'keeps both sides of midnight on the right day in %s',
    (tz) => {
      process.env.TZ = tz
      expect(todayKey(new Date(2026, 11, 29, 23, 59, 59))).toBe('2026-12-29')
      expect(todayKey(new Date(2026, 11, 30, 0, 0, 1))).toBe('2026-12-30')
    },
  )
  it('steps over daylight saving changes and year ends one day at a time', () => {
    process.env.TZ = 'America/New_York'
    expect(addDays('2026-03-07', 1)).toBe('2026-03-08')
    expect(addDays('2026-03-08', 1)).toBe('2026-03-09')
    expect(addDays('2026-11-01', 1)).toBe('2026-11-02')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })
  it('starts weeks on Monday', () => {
    expect(weekdayIndex(MONDAY)).toBe(0)
    expect(weekOf('2027-01-03')).toEqual(weekOf(MONDAY))
    expect(weekOf(MONDAY)[6]).toBe('2027-01-03')
  })
  it('rejects dates that do not exist', () => {
    expect(isDateKey('2026-02-30')).toBe(false)
    expect(isDateKey('2026-12-29')).toBe(true)
  })
})

describe('weekly targets', () => {
  it('counts a session at 80 percent and not below', () => {
    const tuesday = addDays(MONDAY, 1)
    expect(weekTotals(map(day(tuesday, { 'ankles-hips-a': 4 })), MONDAY).mobility).toBe(1)
    expect(weekTotals(map(day(tuesday, { 'ankles-hips-a': 3 })), MONDAY).mobility).toBe(0)
    expect(weekTotals(map(day(tuesday, { legs: 3 })), MONDAY).lifting).toBe(0)
  })
  it('reaches every target when the whole week is done, and no more', () => {
    const records = weekOf(MONDAY).map((key) => {
      const d = buildDay(key)
      for (const s of d.sections) {
        for (const i of visibleItems(d, s)) for (const k of checkKeys(i)) d.checks[k] = true
      }
      return d
    })
    expect(weekTotals(map(...records), MONDAY)).toEqual(weeklyTargets)
    for (const d of records) {
      const c = completion(d)
      expect(c.done).toBe(c.total)
    }
  })
  it('counts both runs and basketball as runs, and ignores other weeks', () => {
    const days = map(
      day(addDays(MONDAY, 3), {}, ['activity/hard-run']),
      day(addDays(MONDAY, 5), {}, ['activity/zone-2-run']),
      day(addDays(MONDAY, 6), {}, ['activity/basketball']),
      day(addDays(MONDAY, -1), {}, ['activity/basketball']),
    )
    expect(weekTotals(days, MONDAY).run).toBe(3)
  })
  it('needs only Qigong and walking on Monday', () => {
    const c = completion(day(MONDAY, { qigong: 8 }, ['activity/walk']))
    expect(c).toEqual({ done: 2, total: 2 })
  })
})

describe('Qigong streak', () => {
  const run = (...offsets: number[]) => map(...offsets.map((o) => day(addDays(MONDAY, o), { qigong: 8 })))
  it('counts back from yesterday until today is done', () => {
    expect(qigongStreak(run(-3, -2, -1), MONDAY)).toBe(3)
    expect(qigongStreak(run(-3, -2, -1, 0), MONDAY)).toBe(4)
  })
  it('breaks on a missed day once that day is over', () => {
    expect(qigongStreak(run(-3, -2), MONDAY)).toBe(0)
    expect(qigongStreak(run(-3, -1), MONDAY)).toBe(1)
  })
  it('works inside the 7:25 block of the morning routine, and needs every movement', () => {
    const wednesday = addDays(MONDAY, 2)
    expect(qigongStreak(map(day(wednesday, { qigong: 8 })), wednesday)).toBe(1)
    expect(qigongStreak(map(day(wednesday, { qigong: 7 })), wednesday)).toBe(0)
  })
})

describe('history', () => {
  const friday = addDays(MONDAY, 4)
  it('suggests the Friday workout not done last time', () => {
    const next = buildDay(addDays(friday, 7))
    expect(suggestedChoice(map(), next)).toBe('shoulders-arms')
    expect(suggestedChoice(map(day(friday, { 'shoulders-arms': 5 })), next)).toBe('chest-back')
    expect(suggestedChoice(map(day(friday, { 'chest-back': 5 })), next)).toBe('shoulders-arms')
    expect(suggestedChoice(map(day(friday, { 'chest-back': 5 }), buildDay(addDays(friday, 6))), next)).toBe(
      'shoulders-arms',
    )
  })
  it('keeps a saved day unchanged when the plan is edited', () => {
    const tuesday = addDays(MONDAY, 1)
    const saved = day(tuesday, { legs: 4 })
    const removed = sessions.legs.exercises.pop()!
    try {
      const main = saved.sections.find((s) => s.id === 'main')!
      expect(main.items).toHaveLength(5)
      expect(buildDay(tuesday).sections[1].items).toHaveLength(4)
      expect(main.items[3].title).toBe('Hamstring Curl')
    } finally {
      sessions.legs.exercises.push(removed)
    }
  })
  it('lists runs oldest first and finds the last logged weights', () => {
    const a = day(addDays(MONDAY, 3))
    a.runs['activity/hard-run'] = { miles: 3, seconds: 1500 }
    const b = day(addDays(MONDAY, 5))
    b.runs['activity/zone-2-run'] = { miles: 5, seconds: 3000 }
    b.lifts['goblet-squat'] = [{ weight: 40, reps: 10 }]
    expect(runHistory(map(b, a)).map((r) => r.title)).toEqual(['Hard run', 'Zone 2 run'])
    expect(lastLift(map(a, b), 'goblet-squat', b.date)).toBeUndefined()
    expect(lastLift(map(a, b), 'goblet-squat', addDays(b.date, 1))?.sets[0].weight).toBe(40)
  })
})
