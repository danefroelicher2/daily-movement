import { ankleAt, both, bothArms, dir, mirror, type ArmSpec, type LegSpec, type PoseSpec } from '../skeleton'
import { gripOf } from '../render'
import type { Illustration, Pose } from '../types'
import type { V } from '../vec'
import { foot, hanging, pose } from './common'
import { X } from './gear'
import { plank } from './morePush'

const air: Partial<Pose> = { airborne: true }
const swungBack: ArmSpec = { upper: dir(-48, 8), fore: dir(-30, 4) }
const dip = (x: number, arms: ArmSpec = swungBack): PoseSpec => ({ hip: [x - 20, 64, 0], pelvis: { pitch: 40 }, head: { pitch: 14 }, ...both(arms, foot(x, 12)) })
const land = (x: number, floor = 0): PoseSpec => ({
  hip: [x - 17, 70 + floor, 0],
  pelvis: { pitch: 32 },
  head: { pitch: 10 },
  ...both({ upper: dir(52, 8), fore: dir(72, 2) }, floor ? { to: [x, 8 + floor, 12], toes: X, bend: X } : foot(x, 12)),
})

const highKnee: PoseSpec = {
  hip: [ankleAt(foot(0, -7, { heelUp: 34 }))[0], ankleAt(foot(0, -7, { heelUp: 34 }))[1] + 83, 0],
  pelvis: { pitch: 2 },
  legL: foot(0, -7, { heelUp: 34 }),
  legR: { thigh: dir(96), shin: dir(2), toes: dir(92) },
  armL: { upper: dir(40, -5), fore: dir(130, 4), fist: true },
  armR: { upper: dir(-40, 6), fore: dir(50, -2), fist: true },
}
const split = (y: number, leg: { legR: LegSpec; legL: LegSpec }): PoseSpec => ({
  hip: [-36, y, 0],
  pelvis: { pitch: 6 },
  armL: { upper: dir(36, -6), fore: dir(118, 4), fist: true },
  armR: { upper: dir(-38, 6), fore: dir(48, -2), fist: true },
  ...leg,
})
const splitDown = split(52, { legR: foot(0, 9), legL: foot(-91, -9, { heelUp: 60, bend: X }) })
const spring = foot(0, 6, { heelUp: 22 })
const ropeArms: ArmSpec = { upper: dir(-8, 12), fore: dir(46, 34), fist: true }

const besideLine = (z: number): PoseSpec => ({
  hip: [-10, 78, z],
  pelvis: { pitch: 20 },
  head: { pitch: 6 },
  ...bothArms({ upper: dir(-10, 14), fore: dir(70, 6), fist: true }),
  legR: foot(0, z + 7),
  legL: foot(0, z - 7),
})
const crouch: PoseSpec = {
  hip: [-22, 40, 0],
  pelvis: { pitch: 72 },
  head: { pitch: 58 },
  ...both({ to: [30, 5, 15], bend: [-1, 0, 0.4], hand: X }, foot(-6, 12, { heelUp: 20, bend: [1, 0.2, 0.3] })),
}
const reachUp: ArmSpec = { upper: dir(168, 6), fore: dir(174, 2) }

export const morePlyometricsPoses: Record<string, Illustration> = {
  'jumping-jack': {
    camera: { turn: 90, tilt: 6 },
    work: ['calves', 'shoulders', 'outer-hips'],
    move: 0.4,
    rest: 0.15,
    arrows: [
      { joint: 'wristR', on: [0], shift: [-8, 0] },
      { joint: 'wristL', on: [0], shift: [8, 0] },
    ],
    poses: [
      pose('Feet together, arms down', { hip: [0, 91, 0], ...both(hanging, foot(0, 7)) }),
      pose('Jump wide, arms overhead', { hip: [0, 85, 0], ...both({ upper: [0.05, 0.85, 0.5], fore: [0.05, 1, -0.05] }, foot(0, 38, { heelUp: 14, toes: [1, 0, 0.25] })) }),
    ],
  },
  'high-knees': {
    camera: { turn: 0, tilt: 6 },
    work: ['hip-flexors', 'calves'],
    move: 0.34,
    rest: 0.08,
    arrows: [{ joint: 'kneeL', on: [0], shift: [14, 0] }],
    poses: [pose('Drive one knee to hip height', highKnee), pose('Switch fast, stay tall', mirror(highKnee))],
  },
  'jump-rope': {
    camera: { turn: 74, tilt: 6 },
    work: ['calves', 'soleus', 'forearms'],
    move: 0.26,
    rest: 0.06,
    props: (s, i) => {
      const [l, r] = [gripOf(s.armL), gripOf(s.armR)]
      const at = (t: number): V => {
        const bow = Math.sin(Math.PI * t) ** 0.6
        const z = l[2] + (r[2] - l[2]) * t
        const mid = (l[1] + r[1]) / 2
        return [l[0] + (i === 0 ? -8 : -14) * bow, i === 0 ? mid + bow * 112 : mid - bow * (mid - 3), z]
      }
      return [{ kind: 'line', points: Array.from({ length: 17 }, (_, k) => at(k / 16)), width: 1.8, fit: true, bias: 4 }]
    },
    arrows: [{ joint: 'heelR', on: [0], shift: [-16, 0] }],
    poses: [
      pose('Rope overhead, land on the balls', { hip: [ankleAt(spring)[0], ankleAt(spring)[1] + 82.5, 0], ...both(ropeArms, spring) }),
      pose('Small hop as it passes', { hip: [4, 104, 0], ...both(ropeArms, { thigh: dir(8), shin: dir(-8), toes: [1, -0.35, 0] }) }, air),
    ],
  },
  'line-hop': {
    camera: { turn: 88, tilt: 22 },
    work: ['calves', 'ankles', 'outer-hips'],
    move: 0.3,
    rest: 0.12,
    order: [0, 1, 2, 1],
    key: 0,
    arrows: [{ joint: 'hip', on: [0], shift: [34, -18] }],
    props: () => [{ kind: 'box', at: [0, 0.4, 0], size: [80, 0.8, 3.5], bias: -60 }],
    poses: [
      pose('Feet together beside a line', besideLine(17)),
      pose('Quick, low hop across', { ...besideLine(0), hip: [-4, 98, 0], pelvis: { pitch: 10 }, ...both({ upper: dir(-10, 14), fore: dir(70, 6), fist: true }, { thigh: dir(20), shin: dir(-22), toes: [1, -0.3, 0] }) }, air),
      pose('Land and go straight back', besideLine(-17)),
    ],
  },
  'broad-jump': {
    camera: { turn: 0, tilt: 6 },
    work: ['glutes', 'quads', 'hamstrings'],
    move: 0.5,
    rest: 0.4,
    order: [0, 1, 2],
    key: 1,
    arrows: [{ joint: 'hip', on: [0], shift: [0, -34] }],
    poses: [
      pose('Dip, arms back', dip(-50)),
      pose('Jump forward, arms swing', { hip: [6, 100, 0], pelvis: { pitch: 26 }, head: { pitch: 8 }, ...both({ upper: dir(128, 8), fore: dir(138, 2) }, { thigh: dir(40), shin: dir(-34), toes: [0.85, -0.5, 0] }) }, air),
      pose('Land soft and stick it', land(56)),
    ],
  },
  'box-jump': {
    camera: { turn: 0, tilt: 8 },
    work: ['quads', 'glutes', 'calves'],
    supported: true,
    move: 0.5,
    rest: 0.45,
    order: [0, 1, 2],
    arrows: [{ joint: 'hip', on: [0], shift: [-20, -26] }],
    props: () => [{ kind: 'box', at: [44, 17.5, 0], size: [50, 35, 56], tone: 'light', bias: -30, fit: true }],
    poses: [
      pose('Dip, arms back', dip(-20)),
      pose('Jump up, knees lift', { hip: [6, 112, 0], pelvis: { pitch: 22 }, head: { pitch: 8 }, ...both({ upper: dir(96, 8), fore: dir(112, 2) }, { thigh: dir(68), shin: dir(-20), toes: [1, 0, 0] }) }, air),
      pose('Land softly, whole feet on', land(42, 35)),
    ],
  },
  'tuck-jump': {
    camera: { turn: 10, tilt: 6 },
    work: ['quads', 'hip-flexors', 'calves'],
    move: 0.42,
    rest: 0.3,
    arrows: [{ joint: 'hip', on: [0], shift: [-30, -4] }],
    poses: [
      pose('Dip and load', dip(0)),
      pose('Knees up at the top', { hip: [0, 126, 0], pelvis: { pitch: 8 }, ...both({ upper: dir(62, 10), fore: dir(84, 2) }, { thigh: dir(102), shin: dir(-6), toes: [0.8, -0.6, 0] }) }, air),
    ],
  },
  'split-jump': {
    camera: { turn: 0, tilt: 6 },
    work: ['quads', 'glutes'],
    move: 0.42,
    rest: 0.35,
    order: [0, 1, 2, 1],
    key: 0,
    arrows: [{ joint: 'hip', on: [0], shift: [-26, 0] }],
    poses: [
      pose('Lunge, one leg forward', splitDown),
      pose('Jump and switch in the air', { ...split(112, { legR: { thigh: dir(14), shin: dir(-24), toes: [0.8, -0.6, 0] }, legL: { thigh: dir(-4), shin: dir(-30), toes: [0.7, -0.7, 0] } }) }, air),
      pose('Land softly on the other side', mirror(splitDown)),
    ],
  },
  burpee: {
    camera: { turn: 0, tilt: 7 },
    work: ['quads', 'chest', 'core'],
    move: 0.55,
    rest: 0.25,
    order: [0, 1, 2, 1, 3],
    key: 2,
    arrows: [{ joint: 'neck', on: [0], shift: [18, 0] }],
    poses: [
      pose('Stand tall', { hip: [-6, 91, 0], ...both(hanging, foot(-6, 12)) }),
      pose('Hands to the floor', crouch),
      pose('Jump or step back to a plank', plank(17.8, { to: [30, 4, 17], bend: [-1, 0, 0.5], hand: X }, foot(-110.2, 9, { heelUp: 70 }))),
      pose('Stand and jump', { hip: [-4, 116, 0], ...both(reachUp, { thigh: dir(3), shin: dir(-5), toes: [0.45, -0.9, 0] }) }, air),
    ],
  },
}
