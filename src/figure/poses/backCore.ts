import { both, bothArms, bothLegs, dir, mirror, type ArmSpec, type PoseSpec } from '../skeleton'
import type { Illustration } from '../types'
import { gripOf } from '../render'
import { allFours, foot, hanging, kneelingLeg, pose, supine, wall } from './common'

const reachOut: PoseSpec = {
  ...allFours,
  armR: { upper: [1, 0.05, 0], fore: [1, 0.08, 0] },
  legL: { thigh: dir(-90), shin: dir(-91), toes: [-0.35, -1, 0] },
}

const tabletop = { thigh: dir(180), shin: dir(92), toes: [0.1, 1, 0] as const }
const deadBugStart: PoseSpec = { ...supine, ...both({ upper: [0.05, 1, 0], fore: [0.05, 1, 0] }, tabletop) }
const deadBugOut: PoseSpec = {
  ...deadBugStart,
  armR: { upper: [-1, 0.2, 0.05], fore: [-1, 0.05, 0] },
  legL: { thigh: [1, 0.22, 0], shin: [1, 0.08, 0], toes: [0.2, 1, 0] },
}

const goalpost = (upper: ArmSpec['upper'], fore: ArmSpec['fore']): PoseSpec => ({
  hip: [0, 90, 0],
  ...both({ upper, fore }, foot(7, 11, { toes: [1, 0, 0.3] })),
})

const cuff = (fore: ArmSpec['fore']): PoseSpec => ({
  hip: [0, 91, 0],
  ...bothLegs(foot(0, 12)),
  armL: { ...bothArms(hanging).armL },
  armR: { upper: [0.02, -1, 0.06], fore, hand: fore, fist: true },
})

export const backCorePoses: Record<string, Illustration> = {
  'cat-cow': {
    camera: { turn: 0, tilt: 8 },
    work: ['spine'],
    move: 1.7,
    rest: 0.6,
    order: [0, 1, 2],
    key: 1,
    arrows: [
      { joint: 'mid', on: [0], shift: [0, -14] },
      { joint: 'mid', on: [1], shift: [0, -22] },
    ],
    poses: [
      pose('Hands under shoulders, knees under hips', allFours),
      pose('Exhale, round the back up', {
        ...allFours,
        hip: [2, 47.6, 0],
        pelvis: { pitch: 48 },
        chest: { pitch: 107 },
        head: { pitch: 150 },
        ...bothLegs({ ...kneelingLeg, thigh: [-0.05, -1, 0] }),
      }),
      pose('Inhale, belly lowers, chest opens', {
        ...allFours,
        pelvis: { pitch: 104 },
        chest: { pitch: 54 },
        head: { pitch: 34 },
      }),
    ],
  },
  'bird-dog': {
    camera: { turn: 12, tilt: 10 },
    work: ['glutes', 'lower-back', 'shoulders'],
    move: 1.2,
    rest: 1.4,
    order: [0, 1, 0, 2],
    key: 1,
    arrows: [
      { joint: 'wristR', on: [0], shift: [6, 0] },
      { joint: 'ankleL', on: [0], shift: [-6, 0] },
    ],
    poses: [
      pose('Back flat', allFours),
      pose('Right arm and left leg reach', reachOut),
      pose('Left arm and right leg reach', mirror(reachOut)),
    ],
  },
  'dead-bug': {
    camera: { turn: 14, tilt: 14 },
    work: ['core'],
    move: 1.4,
    rest: 0.7,
    order: [0, 1, 0, 2],
    key: 1,
    arrows: [
      { joint: 'wristR', on: [0], shift: [-4, -6] },
      { joint: 'ankleL', on: [0], shift: [6, -8] },
    ],
    poses: [
      pose('Arms up, hips and knees at 90 degrees', deadBugStart),
      pose('Right arm and left leg lower', deadBugOut),
      pose('Left arm and right leg lower', mirror(deadBugOut)),
    ],
  },
  'side-plank': {
    camera: { turn: 0, tilt: 12 },
    work: ['obliques:R', 'outer-hips:R'],
    move: 1.1,
    rest: 1.8,
    arrows: [{ joint: 'hip', on: [0], shift: [0, -22] }],
    poses: [
      pose('Elbow under the shoulder, legs stacked', {
        hip: [-8, 17.5, 0],
        pelvis: { heading: 90, side: 80 },
        chest: { side: 46 },
        head: { side: 60 },
        armR: { upper: [0.24, -0.86, 0.46], fore: [-0.8, 0, 0.6] },
        armL: { to: [-10, 32, 10], bend: [0.2, 0.6, 0.6], hand: [1, -0.5, 0] },
        legR: { to: [74, 5, 3], bend: [0, 0, 1], toes: [0.2, 0.1, 1] },
        legL: { to: [75, 13, 0], bend: [0, 0, 1], toes: [0.2, 0, 1] },
      }),
      pose('Straight line from head to feet', {
        hip: [-2.3, 34.4, 0],
        pelvis: { heading: 90, side: 72.4 },
        armR: { upper: [0, -1, 0.02], fore: [-0.8, 0, 0.6] },
        armL: { to: [-6, 50, 9], bend: [0.1, 1, 0.5], hand: [1, -0.4, 0] },
        legR: { to: [76, 5, 0], bend: [0, 0, 1], toes: [0.2, 0.1, 1] },
        legL: { to: [78, 13, 0], bend: [0, 0, 1], toes: [0.2, 0, 1] },
      }),
    ],
  },
  'open-book': {
    camera: { turn: -12, tilt: 42 },
    work: ['upper-back'],
    move: 1.8,
    rest: 0.8,
    arrows: [{ joint: 'wristL', on: [0], shift: [-3, 0] }, { joint: 'wristL', on: [1], shift: [-4, -4] }],
    poses: [0, 1, 2].map((i) =>
      pose(['Knees stacked, palms together', 'Lift the top arm', 'Rotate the chest open'][i], {
        hip: [0, 17.5, 0],
        pelvis: { heading: 90, side: 84 },
        chest: { side: [84, 92, 106][i], twist: [0, -42, -82][i] },
        head: { side: [84, 88, 96][i], twist: [0, -45, -96][i] },
        armR: { upper: [0, [0, 0.02, -0.03][i], 1], fore: [0, 0, 1] },
        armL: [
          { to: [-49, 14, 42], bend: [1, 0.3, 0], hand: [0, -0.1, 1] } as ArmSpec,
          { upper: [0.05, 1, 0.12], fore: [0, 1, 0.1] } as ArmSpec,
          { upper: [-0.05, -0.03, -1], fore: [-0.05, -0.1, -1] } as ArmSpec,
        ][i],
        legR: { thigh: [0.35, -0.03, 0.94], shin: [0.98, -0.05, -0.2], toes: [0.2, 0, 1] },
        legL: { thigh: [0.35, -0.17, 0.92], shin: [0.98, -0.1, -0.2], toes: [0.2, 0, 1] },
      }),
    ),
  },
  'glute-bridge': {
    camera: { turn: 0, tilt: 9 },
    work: ['glutes', 'hamstrings'],
    move: 1.2,
    rest: 0.9,
    arrows: [{ joint: 'hip', on: [0], shift: [0, -16] }],
    poses: [
      pose('Knees bent, feet flat', {
        ...supine,
        ...both({ upper: [1, -0.12, 0.2], fore: [1, -0.05, 0.05] }, foot(38, 11, { bend: [0, 1, 0] })),
      }),
      pose('Shoulders, hips and knees in line', {
        hip: [-5, 33.7, 0],
        pelvis: { pitch: -115.7 },
        head: { pitch: -92 },
        ...both({ upper: [1, -0.2, 0.2], fore: [1, -0.05, 0.05] }, foot(38, 11, { bend: [0, 1, 0] })),
      }),
    ],
  },
  'wall-slide': {
    camera: { turn: 90, tilt: 5 },
    work: ['shoulders', 'upper-back'],
    move: 1.6,
    rest: 0.6,
    arrows: [
      { joint: 'wristR', on: [0], shift: [-10, 0] },
      { joint: 'wristL', on: [0], shift: [10, 0] },
    ],
    props: () => [wall(-11, true)],
    poses: [
      pose('Elbows bent like goalposts', goalpost([-0.12, -0.16, 1], [-0.05, 1, 0.05])),
      pose('Slide up, ribs down', goalpost([-0.1, 0.78, 0.62], [-0.04, 1, 0.12])),
    ],
  },
  'band-external-rotation': {
    camera: { turn: 80, tilt: 20 },
    work: ['rear-delts:R'],
    move: 1.2,
    rest: 0.7,
    arrows: [{ joint: 'wristR', on: [0], shift: [0, 9] }],
    props: (s) => [
      { kind: 'rod', from: [14, 0, -62], to: [14, 150, -62], r: 2.4, tone: 'light' },
      { kind: 'line', points: [[14, 112, -62], gripOf(s.armR)], width: 2.6, fit: true, bias: 30 },
    ],
    poses: [
      pose('Elbow tucked, forearm across the belly', cuff([0.8, 0, -0.6])),
      pose('Rotate the forearm outward', cuff([0.78, 0, 0.62])),
    ],
  },
}

