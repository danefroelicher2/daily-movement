import { describe, expect, it } from 'vitest'
import { advance, guidedItems, leave, pause, READY, startGuided, startHold, SWITCH, timeLeft } from '../src/lib/guided'
import { buildDay } from '../src/lib/plan'

const wednesday = buildDay('2026-12-30')
const mobility = guidedItems(wednesday, 'mobility')
const plank = mobility.find((i) => i.exerciseId === 'side-plank')!
const T = 1_000_000

describe('guided sessions', () => {
  it('walks through the right movements', () => {
    expect(guidedItems(wednesday, 'morning')).toHaveLength(8)
    expect(guidedItems(buildDay('2026-12-29'), 'main').map((i) => i.title)).not.toContain('Walking')
    expect(guidedItems(buildDay('2026-12-28'), 'main').map((i) => i.title)).toEqual(['Walking'])
  })
  it('starts at the first unchecked movement', () => {
    const day = { ...wednesday, checks: { [mobility[0].key]: true as const } }
    expect(startGuided(day, mobility).index).toBe(1)
  })
  it('runs both sides of a hold, with a prompt to switch, then counts the set', () => {
    let s = startHold(startGuided(wednesday, mobility), T)
    expect(advance(s, plank, T + READY * 1000 - 1)).toBe(s)
    s = advance(s, plank, T + READY * 1000)
    expect(s.timer?.phase).toBe('work')
    s = advance(s, plank, T + (READY + 20) * 1000)
    expect(s.timer?.phase).toBe('switch')
    s = advance(s, plank, T + (READY + 20 + SWITCH) * 1000)
    expect([s.timer?.phase, s.side]).toEqual(['work', 1])
    s = advance(s, plank, T + (READY + 40 + SWITCH) * 1000)
    expect([s.timer, s.sets, s.side]).toEqual([null, 1, 0])
  })
  it('is still right after the phone was locked, and waits before the second side', () => {
    let s = startHold(startGuided(wednesday, mobility), T)
    s = advance(s, plank, T + 5000)
    expect(timeLeft(s.timer!, T + 17_000)).toBe(8000)
    const wake = T + 600_000
    s = advance(s, plank, wake)
    expect(s.timer?.phase).toBe('switch')
    expect(timeLeft(s.timer!, wake)).toBe(SWITCH * 1000)
  })
  it('keeps the time left while paused', () => {
    let s = advance(startHold(startGuided(wednesday, mobility), T), plank, T + 5000)
    s = pause(s, T + 10_000)
    expect(advance(s, plank, T + 900_000)).toBe(s)
    s = pause(s, T + 900_000)
    expect(timeLeft(s.timer!, T + 900_000)).toBe(15_000)
  })
  it('remembers what was skipped', () => {
    const s = leave(startGuided(wednesday, mobility), 'a', 'skipped')
    expect([s.index, s.results]).toEqual([1, { a: 'skipped' }])
  })
})
