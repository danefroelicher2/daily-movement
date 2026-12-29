import { gripOf } from '../render'
import { along, frame, type PoseSpec, type Solved } from '../skeleton'
import type { Prop } from '../types'
import { cross, lerp, sub, unit, type V } from '../vec'
import { foot } from './common'

export const X: V = [1, 0, 0]
export const Y: V = [0, 1, 0]
export const Z: V = [0, 0, 1]

export function dumbbell(at: V, axis: V, bias = 0): Prop[] {
  const a = unit(axis)
  return [
    { kind: 'rod', from: along(at, a, -7), to: along(at, a, 7), r: 1.5, tone: 'light', bias, fit: true },
    { kind: 'rod', from: along(at, a, -11), to: along(at, a, -7.5), r: 4.8, bias, fit: true },
    { kind: 'rod', from: along(at, a, 7.5), to: along(at, a, 11), r: 4.8, bias, fit: true },
  ]
}
export const pair = (axis: V) => (s: Solved) => [...dumbbell(gripOf(s.armL), axis), ...dumbbell(gripOf(s.armR), axis)]

/** Palms facing each other: the handles stay square to the forearms as they swing. */
export const neutral = (s: Solved) =>
  [s.armL, s.armR].flatMap((a) => dumbbell(gripOf(a), cross(Z, unit(sub(a.wrist, a.elbow)))))

/** One weight held in both hands. */
export const oneWeight = (s: Solved, axis: V) => dumbbell(lerp(gripOf(s.armL), gripOf(s.armR), 0.5), axis, 6)

export const leg = (x: number, z: number, top: number): Prop => ({ kind: 'rod', from: [x, 1.5, z], to: [x, top, z], r: 1.8, tone: 'light', fit: true })
export const bench = (x0: number, x1: number, top: number, width = 30): Prop[] => [
  { kind: 'box', at: [(x0 + x1) / 2, top - 3, 0], size: [x1 - x0, 6, width], tone: 'light', bias: -4, fit: true },
  ...[x0 + 8, x1 - 8].flatMap((x) => [-1, 1].map((z) => ({ ...leg(x, z * (width / 2 - 4), top - 6), bias: -8 }))),
]
export const seat: Prop[] = bench(-20, 22, 44, 34)
export const seated = foot(43, 15, { toes: [1, 0, 0.2], bend: [1, 1, 0.2] })

export const cableStack = (x: number): Prop => ({ kind: 'box', at: [x, 105, 0], size: [12, 210, 22], tone: 'wall', bias: -80 })

export const BAR = 215
export const highBar = (width: number): Prop[] => [
  { kind: 'rod', from: [10, BAR, -width], to: [10, BAR, width], r: 1.9, fit: true },
  ...[-1, 1].map((z): Prop => ({ kind: 'rod', from: [10, 0, z * width], to: [10, BAR + 4, z * width], r: 2.6, tone: 'light', bias: -60 })),
]

/** Hands behind the head, elbows wide, wherever the trunk is. */
export function behindHead(p: Pick<PoseSpec, 'hip' | 'pelvis' | 'chest'>, open = 1): Pick<PoseSpec, 'armL' | 'armR'> {
  const chest = frame({ ...p.pelvis, ...p.chest })
  const neck = along(along(p.hip, frame(p.pelvis).u, 24), chest.u, 26)
  const at = (k: number): V => along(along(along(neck, chest.u, 11), chest.f, -6), chest.r, k * 9)
  const out = (k: number): V => along(along([0, 0, 0], chest.r, k), chest.f, 1 - open)
  return {
    armR: { to: at(1), bend: out(1), hand: along([0, 0, 0], chest.r, -1) },
    armL: { to: at(-1), bend: out(-1), hand: chest.r },
  }
}
