import { gripOf } from '../render'
import { both, bothArms, dir, frame, straightOver, type ArmSpec, type LegSpec, type PoseSpec, type Solved, type Turn } from '../skeleton'
import type { Illustration, Prop } from '../types'
import { add, along, lerp, mul, perp, sub, unit, type V } from '../vec'
import { foot, pose } from './common'

const Z: V = [0, 0, 1]
const X: V = [1, 0, 0]
const Y: V = [0, 1, 0]

function dumbbell(at: V, axis: V, bias = 0): Prop[] {
  const a = unit(axis)
  return [
    { kind: 'rod', from: along(at, a, -7), to: along(at, a, 7), r: 1.5, tone: 'light', bias, fit: true },
    { kind: 'rod', from: along(at, a, -11), to: along(at, a, -7.5), r: 4.8, bias, fit: true },
    { kind: 'rod', from: along(at, a, 7.5), to: along(at, a, 11), r: 4.8, bias, fit: true },
  ]
}
const pair = (axis: V) => (s: Solved) => [...dumbbell(gripOf(s.armL), axis), ...dumbbell(gripOf(s.armR), axis)]

/** A point given from the base of the neck in the trunk's own directions. */
function fromNeck(hip: V, turn: Turn, fwd: number, up: number, out: number): V {
  const f = frame(turn)
  return along(along(along(along(hip, f.u, 50), f.f, fwd), f.u, up), f.r, out)
}

const leg = (x: number, z: number, top: number): Prop => ({ kind: 'rod', from: [x, 1.5, z], to: [x, top, z], r: 1.8, tone: 'light', fit: true })
const bench = (x0: number, x1: number, top: number, width = 30): Prop[] => [
  { kind: 'box', at: [(x0 + x1) / 2, top - 3, 0], size: [x1 - x0, 6, width], tone: 'light', bias: -4, fit: true },
  ...[x0 + 8, x1 - 8].flatMap((x) => [-1, 1].map((z) => ({ ...leg(x, z * (width / 2 - 4), top - 6), bias: -8 }))),
]

const goblet = (hip: V, turn: Turn, legs: LegSpec): PoseSpec => {
  const wrist = fromNeck(hip, turn, 17, -18, 4)
  return {
    hip,
    pelvis: turn,
    head: { pitch: (turn.pitch ?? 0) * 0.3 },
    ...both({ to: wrist, bend: [-0.1, -1, 0.35], hand: [0.3, 1, -0.1] }, legs),
  }
}
const squatFoot = foot(0, 17, { toes: [1, 0, 0.35], bend: [1, 0.1, 0.45] })

const lungeBack = foot(-91, -9, { heelUp: 60, bend: [1, 0, 0] })
const carrying: ArmSpec = { upper: dir(0, 7), fore: dir(4, 3), hand: [0, -1, 0], fist: true }

const curlLeg = (shin: V, toes: V): LegSpec => ({ thigh: [-1, 0, 0], shin, toes })

const BAR = 215
const barGrip = (z: number): ArmSpec => ({ to: [10, BAR - 5.5, z], bend: [-0.25, -1, 0.5], hand: Y, fist: true })
const highBar = (width: number): Prop[] => [
  { kind: 'rod', from: [10, BAR, -width], to: [10, BAR, width], r: 1.9, fit: true },
  ...[-1, 1].map((z): Prop => ({ kind: 'rod', from: [10, 0, z * width], to: [10, BAR + 4, z * width], r: 2.6, tone: 'light', bias: -60 })),
]
const hanging = (z: number): PoseSpec => ({
  hip: [2, BAR - 5.5 - 53 - 50, 0],
  ...both(barGrip(z), { thigh: dir(4), shin: dir(-14), toes: dir(40) }),
})

const plankFoot = foot(-91.2, 8, { heelUp: 70 })

const pikeFoot = (heelUp: number) => foot(-49, 8.5, { heelUp })

const seat: Prop[] = bench(-20, 22, 44, 34)
const seated = foot(43, 15, { toes: [1, 0, 0.2], bend: [1, 1, 0.2] })

const inclineHip: V = [0, 53, 0]
const inclineAt = (tilt: number, hip: V, behind: number, length: number): Prop => {
  const f = frame({ pitch: tilt })
  return {
    kind: 'box',
    at: along(along(hip, f.u, 30), f.f, behind),
    size: [length, 6, 28],
    pitch: (Math.atan2(f.u[1], f.u[0]) * 180) / Math.PI,
    tone: 'light',
    bias: -3,
    fit: true,
  }
}

const rowFoot = foot(-58, 11, { heelUp: 38 })

const cableStack = (x: number, z = 0): Prop => ({
  kind: 'box',
  at: [x, 105, z],
  size: [12, 210, 22],
  tone: 'wall',
  bias: -80,
})

const shinOf = (l: Solved['legR']) => unit(sub(l.ankle, l.knee))

const rowAnkle: V = [86, 8, 0]
/** Body held straight from the heels, at this angle above the floor. */
const straightFromHeels = (angle: number, arms: ArmSpec): PoseSpec => {
  const f = frame({ pitch: -(90 - angle) })
  const hip = along(rowAnkle, f.u, 83.9)
  return {
    hip,
    pelvis: { pitch: -(90 - angle) },
    ...both(arms, { to: [86, 8, 8.5], bend: Y, toes: [0.25, 1, 0] }),
  }
}

export const strengthPoses: Record<string, Illustration> = {
  'goblet-squat': {
    camera: { turn: 32, tilt: 8 },
    work: ['quads', 'glutes'],
    move: 1.3,
    rest: 0.5,
    arrows: [{ joint: 'hip', on: [0], shift: [-30, 4] }],
    props: (s) => dumbbell(along(along(lerp(gripOf(s.armL), gripOf(s.armR), 0.5), s.chest.f, 3), Y, -4), Y, 6),
    poses: [
      pose('Weight against the chest', goblet([-1, 91, 0], { pitch: 2 }, squatFoot)),
      pose('Sit between the hips, heels down', goblet([-21, 41, 0], { pitch: 26 }, squatFoot)),
    ],
  },
  'romanian-deadlift': {
    camera: { turn: 0, tilt: 6 },
    work: ['hamstrings', 'glutes'],
    move: 1.4,
    rest: 0.5,
    arrows: [
      { joint: 'hip', on: [0], shift: [-20, -8] },
      { joint: 'wristR', on: [0], shift: [14, 0] },
    ],
    props: pair(Z),
    poses: [
      pose('Stand tall, knees soft', {
        hip: [0, 91, 0],
        ...both({ to: [11, 89, 15], bend: [-1, 0, 0.4], hand: [0, -1, 0], fist: true }, foot(0, 9)),
      }),
      pose('Hips back, flat back', {
        hip: [-24, 82.5, 0],
        pelvis: { pitch: 76 },
        head: { pitch: 62 },
        ...both({ to: [16, 42.5, 15], bend: [-1, 0, 0.4], hand: [0, -1, 0], fist: true }, foot(0, 9)),
      }),
    ],
  },
  'reverse-lunge': {
    camera: { turn: 0, tilt: 6 },
    work: ['quads:R', 'glutes:R'],
    move: 1.3,
    rest: 0.5,
    arrows: [
      { joint: 'ankleL', on: [0], shift: [-4, -4] },
      { joint: 'hip', on: [0], shift: [-22, -20] },
    ],
    props: pair(X),
    poses: [
      pose('Stand tall', { hip: [0, 91, 0], ...both(carrying, foot(0, 9)) }),
      pose('Step back, lower straight down', {
        hip: [-37, 50.5, 0],
        pelvis: { pitch: 8 },
        head: { pitch: 2 },
        ...bothArms(carrying),
        legR: foot(0, 9),
        legL: lungeBack,
      }),
    ],
  },
  'hamstring-curl': {
    camera: { turn: 0, tilt: 9 },
    work: ['hamstrings'],
    move: 1.1,
    rest: 0.5,
    supported: true,
    arrows: [{ joint: 'heelR', on: [0], shift: [-4, -8] }],
    props: (s) => {
      const shin = shinOf(s.legR)
      const back = mul(perp(add(s.legR.toes, mul(s.legR.sole, -1)), shin), -1)
      const pad = along(along(lerp(s.legL.ankle, s.legR.ankle, 0.5), shin, -5), back, 8)
      return [
        ...bench(-33, 84, 51.5, 34),
        { kind: 'rod', from: along(pad, Z, -16), to: along(pad, Z, 16), r: 3.6, bias: 16 },
        { kind: 'rod', from: [-42, 58, 21], to: along(pad, Z, 21), r: 1.6, tone: 'light', bias: 14 },
      ]
    },
    poses: [
      pose('Face down, pad above the heels', {
        hip: [0, 61.5, 0],
        pelvis: { pitch: 90 },
        ...both({ to: [64, 39, 20], bend: [0.4, -0.3, 1], hand: [0.4, -1, 0], fist: true }, curlLeg([-1, -0.04, 0], [-0.3, -1, 0])),
      }),
      pose('Curl the heels in, hips down', {
        hip: [0, 61.5, 0],
        pelvis: { pitch: 90 },
        ...both({ to: [64, 39, 20], bend: [0.4, -0.3, 1], hand: [0.4, -1, 0], fist: true }, curlLeg([0.28, 1, 0], [-1, 0.35, 0])),
      }),
    ],
  },
  'pull-up': {
    camera: { turn: 90, tilt: 4 },
    work: ['lats', 'biceps'],
    move: 1.2,
    rest: 0.6,
    supported: true,
    arrows: [{ joint: 'hip', on: [0], shift: [38, 0] }],
    props: () => highBar(52),
    poses: [
      pose('Full hang', hanging(25)),
      pose('Elbows to ribs, chin over the bar', {
        hip: [-3, BAR - 9 - 50, 0],
        pelvis: { pitch: -5 },
        head: { pitch: -8 },
        ...both(barGrip(25), { thigh: dir(6), shin: dir(-20), toes: dir(30) }),
      }),
    ],
  },
  'push-up': {
    camera: { turn: 0, tilt: 9 },
    work: ['chest', 'triceps'],
    move: 1.1,
    rest: 0.5,
    arrows: [{ joint: 'neck', on: [0], shift: [2, -18] }],
    poses: [
      pose('One straight line', {
        hip: [1.4, 41.7, 0],
        pelvis: { pitch: 72.2 },
        head: { pitch: 78 },
        ...both({ to: [49, 4, 20], bend: [-1, 0, 0.5], hand: X }, plankFoot),
      }),
      pose('Chest just above the floor', {
        hip: [5.4, 17.5, 0],
        pelvis: { pitch: 88.5 },
        head: { pitch: 88 },
        ...both({ to: [49, 4, 24], bend: [-1, 0.35, 0.9], hand: X }, plankFoot),
      }),
    ],
  },
  'pike-push-up': {
    camera: { turn: 0, tilt: 8 },
    work: ['shoulders', 'triceps'],
    move: 1.2,
    rest: 0.5,
    arrows: [{ joint: 'head', on: [0], shift: [20, -4] }],
    poses: [
      pose('Hips high, upside-down V', {
        hip: [-4, straightOver(-4, pikeFoot(40)), 0],
        pelvis: { pitch: 141 },
        head: { pitch: 150 },
        ...both({ to: [55, 4, 18], bend: [-1, 0, 0.5], hand: X }, pikeFoot(40)),
      }),
      pose('Head lowers in front of the hands', {
        hip: [18, straightOver(18, pikeFoot(58)), 0],
        pelvis: { pitch: 143 },
        head: { pitch: 152 },
        ...both({ to: [55, 4, 20], bend: [-1, 0.2, 0.55], hand: X }, pikeFoot(58)),
      }),
    ],
  },
  'inverted-row': {
    camera: { turn: 0, tilt: 8 },
    work: ['upper-back', 'biceps'],
    move: 1.1,
    rest: 0.6,
    arrows: [{ joint: 'neck', on: [0], shift: [-30, -14] }],
    props: () => [
      { kind: 'rod', from: [-18, 78, -40], to: [-18, 78, 40], r: 2, fit: true, bias: 20 },
      { kind: 'rod', from: [-18, 0, 40], to: [-18, 82, 40], r: 2.4, tone: 'light', bias: -90 },
    ],
    poses: [
      pose('Straight body, arms long', straightFromHeels(7.7, { to: [-20.5, 73, 22], bend: [0, -1, 0.5], hand: [0.45, 0.9, 0], fist: true })),
      pose('Chest to the bar', straightFromHeels(29, { to: [-20, 72.8, 22], bend: [-0.45, -1, 0.5], hand: [0.35, 0.94, 0], fist: true })),
    ],
  },
  'hollow-hold': {
    camera: { turn: 0, tilt: 9 },
    work: ['core'],
    move: 1.3,
    rest: 1.6,
    arrows: [
      { joint: 'ankleR', on: [0], shift: [6, -6] },
      { joint: 'neck', on: [0], shift: [-16, -16] },
    ],
    poses: [
      pose('Knees tucked, arms by the ears', {
        hip: [0, 10, 0],
        pelvis: { pitch: -90 },
        ...both({ upper: [-1, 0.16, 0], fore: [-1, 0.04, 0] }, { thigh: [-0.2, 1, 0], shin: [0.85, 0.2, 0], toes: [0.6, 0.8, 0] }),
      }),
      pose('Lower back flat, legs long and low', {
        hip: [0, 9.8, 0],
        pelvis: { pitch: -94 },
        chest: { pitch: -66 },
        head: { pitch: -56 },
        ...both({ upper: [-0.9, 0.5, 0], fore: [-0.9, 0.46, 0] }, { thigh: [1, 0.3, 0], shin: [1, 0.27, 0], toes: [1, 0.35, 0] }),
      }),
    ],
  },
  'dead-hang': {
    camera: { turn: 82, tilt: 5 },
    work: ['forearms', 'lats'],
    move: 1.2,
    rest: 1.8,
    supported: true,
    arrows: [{ joint: 'hip', on: [0], shift: [38, 0] }],
    props: (_, i) => [
      ...highBar(46),
      { kind: 'box', at: [i === 0 ? 4 : -46, 12, 0], size: [34, 24, 46], tone: 'light', bias: -50, fit: i === 0 },
    ],
    poses: [
      pose('Stand on a box, full grip', {
        hip: [0, 115, 0],
        ...both(barGrip(20), { to: [0, 32, 9], toes: [1, 0, 0.2] }),
      }),
      pose('Hang long, ribs down', hanging(20)),
    ],
  },
  'dumbbell-shoulder-press': {
    camera: { turn: 62, tilt: 9 },
    work: ['shoulders', 'triceps'],
    move: 1.2,
    rest: 0.5,
    supported: true,
    arrows: [
      { joint: 'wristR', on: [0], shift: [-19, 0] },
      { joint: 'wristL', on: [0], shift: [19, 0] },
    ],
    props: (s) => [
      ...seat,
      { kind: 'box', at: [-15, 84, 0], size: [6, 62, 30], tone: 'light', bias: -30 },
      ...pair(Z)(s),
    ],
    poses: [
      pose('Weights at shoulder height', {
        hip: [0, 54, 0],
        ...both({ upper: [0.2, -0.75, 0.62], fore: [0.02, 1, 0.08], hand: Y, fist: true }, seated),
      }),
      pose('Press straight up', {
        hip: [0, 54, 0],
        ...both({ upper: [0.06, 1, 0.12], fore: [0, 1, -0.05], hand: Y, fist: true }, seated),
      }),
    ],
  },
  'lateral-raise': {
    camera: { turn: 90, tilt: 8 },
    work: ['shoulders'],
    move: 1.2,
    rest: 0.5,
    arrows: [
      { joint: 'wristR', on: [0], shift: [-8, 8] },
      { joint: 'wristL', on: [0], shift: [8, 8] },
    ],
    props: pair([1, -0.15, 0]),
    poses: [
      pose('Weights at the sides', {
        hip: [0, 91, 0],
        ...both({ upper: dir(0, 12), fore: dir(6, 6), fist: true }, foot(0, 12, { toes: [1, 0, 0.3] })),
      }),
      pose('Raise to shoulder height', {
        hip: [0, 91, 0],
        ...both({ upper: [0.1, -0.06, 1], fore: [0.22, -0.02, 1], fist: true }, foot(0, 12, { toes: [1, 0, 0.3] })),
      }),
    ],
  },
  'rear-delt-fly': {
    camera: { turn: 52, tilt: 14 },
    work: ['rear-delts', 'upper-back'],
    move: 1.2,
    rest: 0.5,
    arrows: [
      { joint: 'wristR', on: [0], shift: [-10, 4] },
      { joint: 'wristL', on: [0], shift: [10, 4] },
    ],
    props: pair(X),
    poses: [
      pose('Hinge, weights under the shoulders', {
        hip: [-22, 83, 0],
        pelvis: { pitch: 70 },
        head: { pitch: 58 },
        ...both({ upper: [0, -1, 0.06], fore: [0.08, -1, -0.05], fist: true }, foot(0, 11)),
      }),
      pose('Open the arms, elbows lead', {
        hip: [-22, 83, 0],
        pelvis: { pitch: 70 },
        head: { pitch: 58 },
        ...both({ upper: [0.02, 0.05, 1], fore: [0.12, -0.18, 1], fist: true }, foot(0, 11)),
      }),
    ],
  },
  'dumbbell-curl': {
    camera: { turn: 24, tilt: 7 },
    work: ['biceps'],
    move: 1.1,
    rest: 0.5,
    arrows: [{ joint: 'wristR', on: [0], shift: [10, 6] }],
    props: pair(Z),
    poses: [
      pose('Arms straight, palms forward', {
        hip: [0, 91, 0],
        ...both({ upper: dir(-2, 6), fore: dir(8, 5), fist: true }, foot(0, 10)),
      }),
      pose('Curl up, elbows by the ribs', {
        hip: [0, 91, 0],
        ...both({ upper: dir(2, 6), fore: dir(148, 4), fist: true }, foot(0, 10)),
      }),
    ],
  },
  'triceps-pushdown': {
    camera: { turn: 0, tilt: 7 },
    work: ['triceps'],
    move: 1.1,
    rest: 0.5,
    arrows: [{ joint: 'wristR', on: [0], shift: [16, 4] }],
    props: (s) => {
      const [l, r] = [gripOf(s.armL), gripOf(s.armR)]
      return [
        cableStack(66),
        { kind: 'line', points: [[42, 184, 0], lerp(l, r, 0.5)], width: 1.8, bias: -14 },
        { kind: 'rod', from: along(l, Z, -7), to: along(r, Z, 7), r: 1.8, fit: true, bias: 6 },
        { kind: 'rod', from: [42, 185, 0], to: [62, 185, 0], r: 2.4, tone: 'light', bias: -60, fit: true },
      ]
    },
    poses: [
      pose('Elbows tucked and bent', {
        hip: [-2, 90.5, 0],
        pelvis: { pitch: 8 },
        head: { pitch: 4 },
        ...both({ upper: dir(6), fore: dir(108), fist: true }, foot(0, 10)),
      }),
      pose('Press down until straight', {
        hip: [-2, 90.5, 0],
        pelvis: { pitch: 8 },
        head: { pitch: 4 },
        ...both({ upper: dir(6), fore: dir(16), fist: true }, foot(0, 10)),
      }),
    ],
  },
  'dumbbell-bench-press': {
    camera: { turn: 10, tilt: 17 },
    work: ['chest', 'triceps'],
    move: 1.2,
    rest: 0.5,
    supported: true,
    arrows: [{ joint: 'wristR', on: [0], shift: [-20, 0] }],
    props: (s) => [...bench(-76, 14, 43.5), ...pair(Z)(s)],
    poses: [
      pose('Weights over the chest', {
        hip: [0, 53.5, 0],
        pelvis: { pitch: -90 },
        ...both({ upper: [0.12, 1, 0.02], fore: [0.02, 1, -0.05], hand: Y, fist: true }, seated),
      }),
      pose('Lower beside the chest', {
        hip: [0, 53.5, 0],
        pelvis: { pitch: -90 },
        ...both({ upper: [0.55, -0.32, 0.77], fore: [0, 1, -0.05], hand: Y, fist: true }, seated),
      }),
    ],
  },
  'chest-supported-row': {
    camera: { turn: 0, tilt: 8 },
    work: ['upper-back', 'rear-delts'],
    move: 1.1,
    rest: 0.6,
    arrows: [{ joint: 'elbowR', on: [0], shift: [-12, 0] }],
    props: (s) => [
      inclineAt(50, [0, 63, 0], 13.5, 84),
      { ...leg(34, 0, 78), bias: -30 },
      { ...leg(0, 0, 50), bias: -30 },
      ...pair(X)(s),
    ],
    poses: [
      pose('Chest on the bench, arms long', {
        hip: [0, 63, 0],
        pelvis: { pitch: 50 },
        ...both({ upper: [0.02, -1, 0.06], fore: [0, -1, 0], fist: true }, rowFoot),
      }),
      pose('Elbows past the ribs', {
        hip: [0, 63, 0],
        pelvis: { pitch: 50 },
        ...both({ upper: [-0.88, 0.14, 0.4], fore: [0.12, -1, -0.05], fist: true }, rowFoot),
      }),
    ],
  },
  'incline-dumbbell-press': {
    camera: { turn: 10, tilt: 15 },
    work: ['chest', 'shoulders'],
    move: 1.2,
    rest: 0.5,
    supported: true,
    arrows: [{ joint: 'wristR', on: [0], shift: [-20, 0] }],
    props: (s) => [
      { kind: 'box', at: [6, 40, 0], size: [36, 6, 30], tone: 'light', bias: -4, fit: true },
      inclineAt(-60, inclineHip, -13.5, 74),
      { ...leg(12, 0, 38), bias: -20 },
      { ...leg(-44, 0, 58), bias: -40 },
      ...pair(Z)(s),
    ],
    poses: [
      pose('Weights over the upper chest', {
        hip: inclineHip,
        pelvis: { pitch: -60 },
        ...both({ upper: [0.1, 1, 0.02], fore: [0, 1, -0.05], hand: Y, fist: true }, seated),
      }),
      pose('Lower beside the upper chest', {
        hip: inclineHip,
        pelvis: { pitch: -60 },
        ...both({ upper: [0.42, -0.5, 0.75], fore: [-0.04, 1, -0.05], hand: Y, fist: true }, seated),
      }),
    ],
  },
  'lat-pulldown': {
    camera: { turn: 52, tilt: 9 },
    work: ['lats', 'biceps'],
    move: 1.2,
    rest: 0.5,
    supported: true,
    arrows: [
      { joint: 'wristR', on: [0], shift: [-16, 0] },
      { joint: 'wristL', on: [0], shift: [16, 0] },
    ],
    props: (s) => {
      const [l, r] = [gripOf(s.armL), gripOf(s.armR)]
      return [
        ...bench(-20, 20, 42, 32),
        { kind: 'rod', from: [27, 66, -20], to: [27, 66, 20], r: 4.6, bias: 20 },
        { kind: 'rod', from: [52, 2, 0], to: [52, 70, 0], r: 2.2, tone: 'light', bias: -10 },
        { kind: 'line', points: [[14, 230, 0], lerp(l, r, 0.5)], width: 1.8, bias: 10 },
        { kind: 'rod', from: along(l, Z, -9), to: along(r, Z, 9), r: 1.9, fit: true, bias: 4 },
      ]
    },
    poses: [
      pose('Arms long, thighs under the pads', {
        hip: [0, 52, 0],
        pelvis: { pitch: -4 },
        ...both({ to: [10, 150, 34], bend: [-0.2, -0.6, 1], hand: [0.1, 1, 0], fist: true }, seated),
      }),
      pose('Bar to the upper chest', {
        hip: [0, 52, 0],
        pelvis: { pitch: -16 },
        head: { pitch: -10 },
        ...both({ to: [9, 92, 36], bend: [-0.5, -1, 0.2], hand: [0.1, 1, 0], fist: true }, seated),
      }),
    ],
  },
  'face-pull': {
    camera: { turn: 30, tilt: 8 },
    work: ['rear-delts', 'upper-back'],
    move: 1.1,
    rest: 0.7,
    arrows: [{ joint: 'elbowR', on: [0], shift: [-6, -12] }],
    props: (s) => [
      cableStack(112),
      ...[s.armL, s.armR].map((a): Prop => ({ kind: 'line', points: [[84, 158, 0], gripOf(a)], width: 2.6, bias: 6 })),
      { kind: 'line', points: [[84, 158, 0], [106, 158, 0]], width: 1.8, bias: -20 },
    ],
    poses: [
      pose('Arms straight, rope at face height', {
        hip: [-2, 90.5, 0],
        pelvis: { pitch: -3 },
        ...both({ upper: [1, 0.12, -0.18], fore: [1, 0.2, -0.22], fist: true }, foot(0, 12)),
      }),
      pose('Hands beside the ears, elbows wide', {
        hip: [-2, 90.5, 0],
        pelvis: { pitch: -3 },
        ...both({ upper: [0.02, 0.1, 1], fore: [0.2, 0.85, -0.5], hand: [0.1, 1, -0.1], fist: true }, foot(0, 12)),
      }),
    ],
  },
}

