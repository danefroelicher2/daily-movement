import { both, bothArms, dir, mirror, type PoseSpec } from '../skeleton'
import type { Illustration } from '../types'
import { along } from '../vec'
import { gripOf } from '../render'
import { foot, pose } from './common'

const stride: PoseSpec = {
  hip: [0, 88.5, 0],
  pelvis: { pitch: 3 },
  legR: foot(26, 7, { toesUp: 14 }),
  legL: foot(-30, -7, { heelUp: 30 }),
  armR: { upper: dir(-24, 6), fore: dir(-6, 4) },
  armL: { upper: dir(20, -6), fore: dir(38, -4) },
}

const run = (hip: number, lean: number, drive: number): PoseSpec => ({
  hip: [0, hip, 0],
  pelvis: { pitch: lean },
  legR: { thigh: dir(drive), shin: dir(drive - 95), toes: dir(drive - 5) },
  legL: foot(-22, -6, { heelUp: 34 }),
  armR: { upper: dir(-48, 6), fore: dir(48, -4), fist: true },
  armL: { upper: dir(30, -6), fore: dir(125, 10), fist: true },
})
const hard = run(91, 14, 66)
const easy = run(89.5, 6, 42)

export const activityPoses: Record<string, Illustration> = {
  walk: {
    camera: { turn: 0, tilt: 6 },
    work: [],
    move: 0.55,
    rest: 0,
    key: 0,
    poses: [pose('Step', stride), pose('Step', mirror(stride))],
  },
  'hard-run': {
    camera: { turn: 0, tilt: 6 },
    work: [],
    move: 0.34,
    rest: 0,
    key: 0,
    poses: [pose('Drive', hard), pose('Drive', mirror(hard))],
  },
  'zone-2-run': {
    camera: { turn: 0, tilt: 6 },
    work: [],
    move: 0.42,
    rest: 0,
    key: 0,
    poses: [pose('Easy stride', easy), pose('Easy stride', mirror(easy))],
  },
  basketball: {
    camera: { turn: 20, tilt: 8 },
    work: [],
    move: 0.7,
    rest: 0.4,
    props: (s) => [
      { kind: 'ball', at: along(along(gripOf(s.armR), s.armR.hand, 8), [1, 0, 0], 6), r: 12, tone: 'light', fit: true, bias: 14 },
    ],
    poses: [
      pose('Gather', {
        hip: [-12, 76, 0],
        pelvis: { pitch: 24 },
        head: { pitch: 4 },
        ...both({ to: [30, 98, 9], bend: [-0.3, -1, 0.6] }, foot(0, 14)),
      }),
      pose('Shoot', {
        hip: [2, 91.5, 0],
        head: { pitch: -14 },
        ...both({}, foot(0, 11)),
        armR: { upper: dir(140, -4), fore: dir(170, -6), hand: [-0.1, 1, 0] },
        armL: { upper: dir(136, 4), fore: dir(165, 14) },
      }),
    ],
  },
  spa: {
    camera: { turn: 0, tilt: 10 },
    work: [],
    key: 0,
    props: () => [
      { kind: 'box', at: [26, 17, 28], size: [122, 34, 3], tone: 'light', bias: 60, fit: true },
      { kind: 'box', at: [26, 17, -28], size: [122, 34, 3], tone: 'wall', bias: -60 },
    ],
    poses: [0, 1].map((i) =>
      pose('Rest', {
        hip: [0, 11, 0],
        pelvis: { pitch: -22 },
        head: { pitch: -10 - i * 6 },
        ...both(
          { to: [-6, 40, 26], bend: [-1, -0.4, 0.5], hand: [1, -0.1, 0] },
          foot(62, 10, { bend: [0, 1, 0] }),
        ),
      }),
    ),
  },
  reflection: {
    camera: { turn: 24, tilt: 10 },
    work: [],
    key: 0,
    props: (s) => [
      { kind: 'box', at: [0, 42, 0], size: [42, 4, 42], tone: 'light', fit: true },
      ...[-1, 1].flatMap((z) =>
        [-18, 18].map((x) => ({ kind: 'rod', from: [x, 2, z * 18], to: [x, 40, z * 18], r: 1.8, tone: 'light' }) as const),
      ),
      { kind: 'box', at: along(gripOf(s.armR), [0, 1, -0.9], 9), size: [20, 1.6, 30], pitch: 32, bias: 20 },
    ],
    poses: [0, 1].map((i) =>
      pose('Read and write', {
        hip: [0, 53, 0],
        pelvis: { pitch: 6 },
        head: { pitch: 30 + i * 5 },
        ...bothArms({ to: [30, 70, 10], bend: [-0.4, -1, 0.5], hand: [1, 0.1, 0] }),
        legR: foot(40, 10, { bend: [1, 1, 0] }),
        legL: foot(40, -10, { bend: [1, 1, 0] }),
      }),
    ),
  },
}
