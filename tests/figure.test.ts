import { describe, expect, it } from 'vitest'
import { exercises } from '../src/data/exercises'
import { illustrations } from '../src/figure/poses'
import { ballOf, bodyDots, solvedPoses } from '../src/figure/render'
import { blend, BONES, type Leg, type Solved } from '../src/figure/skeleton'
import { dist, dot, len, perp, sub, unit } from '../src/figure/vec'

const lowest = (s: Solved) => Math.min(...bodyDots(s).map((d) => d.c[1] - d.r))

const boneLengths = (s: Solved) => [
  dist(s.hip, s.mid),
  dist(s.mid, s.neck),
  ...[s.armL, s.armR].flatMap((a) => [dist(a.shoulder, a.elbow), dist(a.elbow, a.wrist)]),
  ...[s.legL, s.legR].flatMap((l) => [dist(l.hip, l.knee), dist(l.knee, l.ankle)]),
]
const expected = [
  BONES.lumbar,
  BONES.thoracic,
  ...[0, 1].flatMap(() => [BONES.upperArm, BONES.forearm]),
  ...[0, 1].flatMap(() => [BONES.thigh, BONES.shin]),
]

/** Positive when the knee folds the way knees fold: the heel goes toward the back of the thigh. */
function kneeFold(l: Leg): { bend: number; right: number } {
  const thigh = unit(sub(l.knee, l.hip))
  const shin = unit(sub(l.ankle, l.knee))
  const bend = (Math.acos(Math.min(1, dot(thigh, shin))) * 180) / Math.PI
  // The front of the shin lies between the toes and the top of the foot, pointed or flat, square to the bone.
  return { bend, right: dot(sub(thigh, shin), perp(sub(l.toes, l.sole), shin)) }
}

it('has pictures for every exercise', () => {
  for (const e of exercises) expect(illustrations[e.id], e.id).toBeDefined()
})

describe.each(Object.entries(illustrations))('%s', (_, ill) => {
  const poses = solvedPoses(ill)
  it('has at least two poses and every target is within reach', () => {
    expect(poses.length).toBeGreaterThanOrEqual(2)
    poses.forEach((s, i) => expect(s.miss, `pose ${i + 1}`).toBeLessThan(1))
  })
  it('never bends a knee backwards', () => {
    poses.forEach((s, i) => {
      for (const [side, leg] of [['left', s.legL], ['right', s.legR]] as const) {
        const { bend, right } = kneeFold(leg)
        if (bend > 12) expect(right, `pose ${i + 1} ${side}`).toBeGreaterThan(0)
      }
    })
  })
  it('rests on the floor without sinking into it', () => {
    poses.forEach((s, i) => {
      const y = lowest(s)
      expect(y, `pose ${i + 1}`).toBeGreaterThan(-1.6)
      if (ill.poses[i].airborne) expect(y, `pose ${i + 1}`).toBeGreaterThan(2)
      else if (!ill.supported) expect(y, `pose ${i + 1}`).toBeLessThan(1)
    })
  })
  it('keeps limb lengths while it moves', () => {
    const order = ill.order ?? poses.map((_, i) => i)
    order.forEach((from, k) => {
      const to = order[(k + 1) % order.length]
      for (const t of [0, 0.25, 0.5, 0.75]) {
        boneLengths(blend(poses[from], poses[to], t)).forEach((length, b) =>
          expect(Math.abs(length - expected[b])).toBeLessThan(0.1),
        )
      }
    })
  })
})

it('keeps feet attached to ankles', () => {
  for (const ill of Object.values(illustrations)) {
    for (const s of solvedPoses(ill)) {
      for (const l of [s.legL, s.legR]) expect(len(sub(ballOf(l), l.ankle))).toBeLessThan(14)
    }
  }
})
