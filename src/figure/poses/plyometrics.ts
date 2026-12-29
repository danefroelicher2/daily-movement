import { ankleAt, both, bothArms, dir, mirror, type ArmSpec, type PoseSpec } from '../skeleton'
import type { Illustration } from '../types'
import { foot, pose } from './common'

const runArms: ArmSpec = { upper: dir(-14, 8), fore: dir(78, 4), fist: true }
const spring = foot(0, 8, { heelUp: 24 })

const hop = foot(0, -6, { heelUp: 42 })
const skipping: PoseSpec = {
  hip: [ankleAt(hop)[0] - 1, ankleAt(hop)[1] + 83.5, 0],
  pelvis: { pitch: 4 },
  legL: hop,
  legR: { thigh: dir(88), shin: dir(-4), toes: dir(96) },
  armL: { upper: dir(52, -4), fore: dir(138, 6), fist: true },
  armR: { upper: dir(-42, 6), fore: dir(46, -2), fist: true },
}

const onLeft: PoseSpec = {
  hip: [-14, 73, -36],
  pelvis: { pitch: 28 },
  head: { pitch: 8 },
  legL: foot(0, -40, { bend: [1, 0, 0.05] }),
  legR: { thigh: [0.05, -1, 0.3], shin: [-1, -0.12, 0.05], toes: [-0.45, -1, 0] },
  armL: { upper: dir(-34, -14), fore: dir(38, 4), fist: true },
  armR: { upper: dir(42, 12), fore: dir(100, -16), fist: true },
}

export const plyometricsPoses: Record<string, Illustration> = {
  'pogo-hop': {
    camera: { turn: 0, tilt: 6 },
    work: ['calves', 'soleus', 'ankles'],
    move: 0.22,
    rest: 0.05,
    arrows: [{ joint: 'heelR', on: [0], shift: [-16, 0] }],
    poses: [
      pose('Balls of the feet, knees almost straight', {
        hip: [ankleAt(spring)[0], ankleAt(spring)[1] + 83, 0],
        pelvis: { pitch: 2 },
        ...both(runArms, spring),
      }),
      pose('Spring up from the ankles', {
        hip: [4, 112, 0],
        pelvis: { pitch: 2 },
        ...both({ ...runArms, upper: dir(-6, 8) }, { thigh: dir(5), shin: dir(-4), toes: [1, 0.08, 0] }),
      }, { airborne: true }),
    ],
  },
  skip: {
    camera: { turn: 0, tilt: 6 },
    work: ['hip-flexors', 'calves'],
    move: 0.42,
    rest: 0.12,
    arrows: [{ joint: 'kneeL', on: [0], shift: [14, 2] }],
    poses: [pose('Knee up, opposite arm forward', skipping), pose('Land softly and switch', mirror(skipping))],
  },
  'lateral-bound': {
    camera: { turn: 66, tilt: 9 },
    work: ['outer-hips', 'quads'],
    move: 0.42,
    rest: 0.5,
    key: 0,
    arrows: [{ joint: 'hip', on: [0], shift: [-46, -8] }],
    poses: [
      pose('Load one leg, hips back', onLeft),
      pose('Push off sideways', {
        hip: [0, 104, 0],
        pelvis: { pitch: 8, side: 6 },
        ...bothArms({ upper: dir(10, 48), fore: dir(40, 28), fist: true }),
        legR: { thigh: [0.25, -0.8, 0.55], shin: [-0.1, -0.95, 0.3], toes: [0.85, -0.4, 0.2] },
        legL: { thigh: [0.05, -0.8, -0.6], shin: [-0.25, -0.7, -0.66], toes: [0.6, -0.8, -0.2] },
      }, { airborne: true }),
      pose('Land on the other foot and hold', mirror(onLeft)),
    ],
  },
  'squat-jump': {
    camera: { turn: 0, tilt: 6 },
    work: ['quads', 'glutes', 'calves'],
    move: 0.45,
    rest: 0.35,
    order: [0, 1, 2],
    key: 0,
    arrows: [
      { joint: 'hip', on: [0], shift: [-26, 0] },
      { joint: 'hip', on: [1], shift: [-26, 0] },
    ],
    poses: [
      pose('Dip, arms back', {
        hip: [-20, 64, 0],
        pelvis: { pitch: 40 },
        head: { pitch: 14 },
        ...both({ upper: dir(-48, 8), fore: dir(-30, 4) }, foot(0, 12)),
      }),
      pose('Jump straight up, reach tall', {
        hip: [2, 122, 0],
        ...both({ upper: dir(168, 6), fore: dir(174, 2) }, { thigh: dir(3), shin: dir(-5), toes: [0.45, -0.9, 0] }),
      }, { airborne: true }),
      pose('Land softly, knees bent', {
        hip: [-17, 70, 0],
        pelvis: { pitch: 32 },
        head: { pitch: 10 },
        ...both({ upper: dir(52, 8), fore: dir(72, 2) }, foot(0, 12)),
      }),
    ],
  },
}
