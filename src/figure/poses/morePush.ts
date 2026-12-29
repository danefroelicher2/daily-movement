import { ankleAt, along, both, dir, frame, type ArmSpec, type LegSpec, type PoseSpec } from '../skeleton'
import type { Illustration } from '../types'
import type { V } from '../vec'
import { foot, pose, supine } from './common'
import { bench, oneWeight, X, Y, neutral, pair, seat, seated, Z } from './gear'

const toesTucked = foot(-91.2, 8, { heelUp: 70 })

/** A straight body from the ankles up, at this angle above level. */
export function plank(angle: number, armR: ArmSpec, leg: LegSpec = toesTucked): PoseSpec {
  const turn = { pitch: 90 - angle }
  const ankle = leg.floor ? ankleAt(leg) : leg.to!
  return { hip: along([ankle[0], ankle[1], 0], frame(turn).u, 83.8), pelvis: turn, ...both(armR, leg) }
}

/** The same line, from the knees. */
export function fromKnees(x: number, angle: number, armR: ArmSpec): PoseSpec {
  const turn = { pitch: 90 - angle }
  const u = frame(turn).u
  return {
    hip: along([x, 5.6, 0], u, 42),
    pelvis: turn,
    ...both(armR, { thigh: [-u[0], -u[1], 0], shin: dir(-92), toes: [-1, -0.35, 0] }),
  }
}

const palm = (x: number, y: number, z: number, bend: V): ArmSpec => ({ to: [x, y, z], bend, hand: X })
const onBench: LegSpec = { to: [-85, 60, 8.5], toes: [0.2, -1, 0], bend: [0, -1, 0] }
const lying = { hip: [0, 53.5, 0] as V, pelvis: { pitch: -90 } }
const fistUp = { hand: Y, fist: true }
const hinge = { hip: [-22, 83, 0] as V, pelvis: { pitch: 70 }, head: { pitch: 58 } }

export const morePushPoses: Record<string, Illustration> = {
  'incline-push-up': {
    camera: { turn: 0, tilt: 9 },
    work: ['chest', 'triceps'],
    arrows: [{ joint: 'neck', on: [0], shift: [-4, -22] }],
    props: () => bench(36, 76, 45, 60),
    poses: [
      pose('Hands on a bench, body straight', plank(37, palm(46, 49, 20, [-1, 0, 0.5]))),
      pose('Chest to the edge', plank(23, palm(46, 49, 23, [-1, 0.3, 0.9]))),
    ],
  },
  'decline-push-up': {
    camera: { turn: 0, tilt: 9 },
    work: ['chest', 'shoulders'],
    arrows: [{ joint: 'neck', on: [0], shift: [6, -18] }],
    props: () => bench(-112, -72, 45, 40),
    poses: [
      pose('Feet on a bench, hands down', plank(-1.4, palm(50, 4, 20, [-1, 0, 0.5]), onBench)),
      pose('Lower with a straight body', plank(-15, palm(50, 4, 24, [-1, 0.35, 0.9]), onBench)),
    ],
  },
  'close-grip-push-up': {
    camera: { turn: 30, tilt: 12 },
    work: ['triceps', 'chest'],
    arrows: [{ joint: 'neck', on: [0], shift: [6, -20] }],
    poses: [
      pose('Hands under the breastbone', plank(17.8, palm(49, 4, 8, [-1, 0, 0.4]))),
      pose('Elbows brush the ribs', plank(3.5, palm(46, 4, 9, [-1, 0.4, 0.5]))),
    ],
  },
  'knee-push-up': {
    camera: { turn: 0, tilt: 9 },
    work: ['chest', 'triceps'],
    arrows: [{ joint: 'neck', on: [0], shift: [2, -18] }],
    poses: [
      pose('Straight from knees to head', fromKnees(-35, 33, palm(50, 4, 19, [-1, 0, 0.5]))),
      pose('Chest just above the floor', fromKnees(-35, 8, palm(50, 4, 23, [-1, 0.35, 0.9]))),
    ],
  },
  'floor-press': {
    camera: { turn: 12, tilt: 16 },
    work: ['chest', 'triceps'],
    arrows: [{ joint: 'wristR', on: [0], shift: [-20, 0] }],
    props: pair(Z),
    poses: [
      pose('On the floor, weights over the chest', {
        ...supine,
        ...both({ upper: [0.12, 1, 0.02], fore: [0.02, 1, -0.05], ...fistUp }, foot(38, 11, { bend: Y })),
      }),
      pose('Upper arms touch the floor softly', {
        ...supine,
        ...both({ upper: [0.6, -0.13, 0.77], fore: [0, 1, -0.05], ...fistUp }, foot(38, 11, { bend: Y })),
      }),
    ],
  },
  'dumbbell-fly': {
    camera: { turn: 48, tilt: 18 },
    work: ['chest'],
    supported: true,
    arrows: [
      { joint: 'wristR', on: [0], shift: [-6, -10] },
      { joint: 'wristL', on: [0], shift: [6, -10] },
    ],
    props: (s) => [...bench(-76, 14, 43.5), ...pair(X)(s)],
    poses: [
      pose('Palms facing, elbows soft', {
        ...lying,
        ...both({ upper: [0.05, 1, 0.12], fore: [0, 1, -0.35], fist: true }, seated),
      }),
      pose('Open wide, feel the chest stretch', {
        ...lying,
        ...both({ upper: [0.12, -0.05, 1], fore: [0, 0.4, 1], fist: true }, seated),
      }),
    ],
  },
  'arnold-press': {
    camera: { turn: 62, tilt: 9 },
    work: ['shoulders', 'triceps'],
    supported: true,
    arrows: [
      { joint: 'wristR', on: [0, 1], shift: [-14, 0] },
      { joint: 'wristL', on: [0, 1], shift: [14, 0] },
    ],
    props: (s) => [...seat, { kind: 'box', at: [-15, 84, 0], size: [6, 62, 30], tone: 'light', bias: -30 }, ...pair(Z)(s)],
    poses: [
      pose('Weights in front, palms to you', {
        hip: [0, 54, 0],
        ...both({ upper: [0.7, -0.75, 0], fore: [0.05, 1, 0], ...fistUp }, seated),
      }),
      pose('Open the elbows as you rise', {
        hip: [0, 54, 0],
        ...both({ upper: [0.2, -0.2, 0.9], fore: [0.02, 1, 0.05], ...fistUp }, seated),
      }),
      pose('Palms forward, press overhead', {
        hip: [0, 54, 0],
        ...both({ upper: [0.06, 1, 0.12], fore: [0, 1, -0.05], ...fistUp }, seated),
      }),
    ],
  },
  'front-raise': {
    camera: { turn: 20, tilt: 7 },
    work: ['shoulders'],
    arrows: [{ joint: 'wristR', on: [0], shift: [10, 6] }],
    props: pair(Z),
    poses: [
      pose('Weights in front of the thighs', { hip: [0, 91, 0], ...both({ upper: dir(6, 3), fore: dir(12, 2), fist: true }, foot(0, 10)) }),
      pose('Raise to shoulder height', { hip: [0, 91, 0], pelvis: { pitch: -2 }, ...both({ upper: dir(84, 2), fore: dir(90, 1), fist: true }, foot(0, 10)) }),
    ],
  },
  'squeeze-press': {
    camera: { turn: 34, tilt: 18 },
    work: ['chest', 'triceps'],
    supported: true,
    arrows: [{ joint: 'wristR', on: [0], shift: [-20, 0] }],
    props: (s) => [...bench(-76, 14, 43.5), ...pair(X)(s)],
    poses: [
      pose('Weights pressed together', { ...lying, ...both({ to: [-44, 103, 5.5], bend: [0.3, 0, 1], ...fistUp }, seated) }),
      pose('Lower, still squeezing', { ...lying, ...both({ to: [-38, 77, 5.5], bend: [0.6, -0.4, 1], ...fistUp }, seated) }),
    ],
  },
  'skull-crusher': {
    camera: { turn: 8, tilt: 14 },
    work: ['triceps'],
    supported: true,
    arrows: [{ joint: 'wristR', on: [0], shift: [-8, -8] }],
    props: (s) => [...bench(-76, 14, 43.5), ...neutral(s)],
    poses: [
      pose('Arms straight, tilted back', { ...lying, ...both({ upper: [-0.2, 1, 0], fore: [-0.12, 1, 0], fist: true }, seated) }),
      pose('Bend only at the elbows', { ...lying, ...both({ upper: [-0.2, 1, 0], fore: [-1, -0.25, 0], fist: true }, seated) }),
    ],
  },
  'overhead-extension': {
    camera: { turn: 22, tilt: 6 },
    work: ['triceps'],
    arrows: [{ joint: 'wristR', on: [0], shift: [-16, 0] }],
    props: (s) => oneWeight(s, Y),
    poses: [
      pose('One weight overhead, both hands', { hip: [0, 91, 0], ...both({ to: [4, 190, 5], bend: [0.4, 0, 1], ...fistUp }, foot(0, 11)) }),
      pose('Lower behind the head', {
        hip: [0, 91, 0],
        ...both({ upper: [0.22, 1, 0.05], fore: [-0.85, -0.12, -0.55], hand: [-0.6, -0.8, 0], fist: true }, foot(0, 11)),
      }),
    ],
  },
  'triceps-kickback': {
    camera: { turn: 0, tilt: 7 },
    work: ['triceps'],
    arrows: [{ joint: 'wristR', on: [0], shift: [-4, 10] }],
    props: neutral,
    poses: [
      pose('Hinged, upper arms along the ribs', { ...hinge, ...both({ upper: [-1, -0.08, 0.1], fore: [0.15, -1, 0], fist: true }, foot(0, 11)) }),
      pose('Straighten the elbows', { ...hinge, ...both({ upper: [-1, -0.08, 0.1], fore: [-1, 0.02, 0.05], fist: true }, foot(0, 11)) }),
    ],
  },
  'bench-dip': {
    camera: { turn: 12, tilt: 9 },
    work: ['triceps', 'chest'],
    arrows: [{ joint: 'hip', on: [0], shift: [26, -6] }],
    props: () => bench(-36, 0, 45, 56),
    poses: [
      pose('Hands on the edge, hips in front', {
        hip: [12, 51, 0],
        ...both({ to: [-3, 49, 20], bend: [-1, 0, 0.1], hand: [1, -0.3, 0] }, foot(66, 10, { bend: Y })),
      }),
      pose('Elbows bend straight back', {
        hip: [14, 28, 0],
        ...both({ to: [-3, 49, 20], bend: [-1, 0.2, 0.1], hand: [1, -0.3, 0] }, foot(66, 10, { bend: Y })),
      }),
    ],
  },
}

