import { beforeEach, describe, expect, it } from 'vitest'
import { paceTicks } from '../src/components/PaceChart'
import { exportBackup, parseBackup } from '../src/lib/backup'
import { qigongStreak, runHistory, weekTotals } from '../src/lib/progress'
import {
  defaultSettings,
  getState,
  load,
  replaceEverything,
  setChecked,
  setLift,
  setRun,
  setSettings,
  setVote,
  settled,
} from '../src/lib/store'
import { sessions } from '../src/data/schedule'

const THURSDAY = '2026-12-24'
const qigong = sessions.qigong.exercises.map((p) => `qigong/${p.exerciseId}`)

beforeEach(async () => {
  await replaceEverything([], defaultSettings)
})

async function fill() {
  setChecked('2026-12-23', qigong, true)
  setChecked(THURSDAY, qigong, true)
  const run = getState()
    .days.get(THURSDAY)!
    .sections.flatMap((s) => s.items)
    .find((i) => i.logsRun)!
  setRun(THURSDAY, run.key, { miles: 4.2, seconds: 2525 })
  setLift(THURSDAY, 'goblet-squat', [{ weight: 40, reps: 10 }, { weight: null, reps: null }])
  setVote('plank', 'like')
  setVote('burpee', 'dislike')
  setVote('crunch', 'like')
  setVote('crunch', null)
  setSettings({ sound: false, theme: 'dark', safetySeen: true })
  await settled()
}
const file = () => exportBackup(getState().days.values(), getState().settings, getState().votes)

describe('export and import', () => {
  it('brings back everything after a reset, and it is on disk', async () => {
    await fill()
    const before = getState()
    const text = file()
    await replaceEverything([], defaultSettings)
    expect(getState().days.size).toBe(0)

    const backup = parseBackup(text)
    await replaceEverything(backup.days, backup.settings, backup.votes)
    await load()
    const after = getState()
    expect([...after.days]).toEqual([...before.days])
    expect(after.settings).toEqual(before.settings)
    expect(after.votes).toEqual({ plank: 'like', burpee: 'dislike' })
    expect(qigongStreak(after.days, '2026-12-25')).toBe(2)
    expect(weekTotals(after.days, THURSDAY).run).toBe(1)
    expect(runHistory(after.days)).toHaveLength(1)
  })

  it.each([
    ['not JSON', () => 'hello', /not readable/],
    ['another app', () => '{"app":"other"}', /not a Daily Movement/],
    ['a newer version', () => file().replace('"version":1', '"version":2'), /different version/],
    ['a bad date', () => file().replace('"date":"2026-12-24"', '"date":"2026-02-31"'), /damaged/],
    ['a run with no distance', () => file().replace('"miles":4.2', '"miles":0'), /damaged/],
    ['an unknown call', () => file().replace('"plank":"like"', '"plank":"love"'), /damaged/],
    ['a repeated day', () => file().replace('"date":"2026-12-24"', '"date":"2026-12-23"'), /twice/],
  ])('refuses %s', async (_, text, message) => {
    await fill()
    expect(() => parseBackup(text())).toThrow(message)
  })
})

it('still reads a backup made before likes existed', async () => {
  await fill()
  const { votes: _, ...old } = JSON.parse(file())
  expect(parseBackup(JSON.stringify(old)).votes).toEqual({})
})

describe('pace axis', () => {
  it.each([
    [540, 540],
    [541, 602],
    [400, 1300],
  ])('covers %i to %i with a few round steps', (low, high) => {
    const ticks = paceTicks(low, high)
    expect(ticks[0]).toBeLessThanOrEqual(low)
    expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(high)
    expect(ticks.length).toBeGreaterThan(1)
    expect(ticks.length).toBeLessThan(8)
  })
})
