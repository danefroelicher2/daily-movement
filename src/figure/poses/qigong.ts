import { ankleAt, both, bothArms, bothLegs, dir, mirror, type ArmSpec, type LegSpec, type PoseSpec } from '../skeleton'
import type { Illustration } from '../types'
import { foot, hanging, pose } from './common'

const shoulderWidth = foot(0, 17, { toes: [1, 0, 0.3] })
const wide = (z: number): LegSpec => foot(0, z, { toes: [0.8, 0, 0.55], bend: [0.7, 0, 0.75] })
const bellyHands: ArmSpec = { to: [21, 98, 9], bend: [-0.4, -0.3, 1], hand: [0.15, 0, -1] }

const bowCentre: PoseSpec = {
  hip: [-4, 84, 0],
  ...bothLegs(wide(38)),
  armR: { to: [23, 118, -5], bend: [0, -1, 0.7], hand: [0.2, 0.7, -0.7] },
  armL: { to: [18, 118, 5], bend: [0, -1, -0.7], hand: [0.2, 0.7, 0.7] },
}
const bowLeft: PoseSpec = {
  hip: [-4, 79, 0],
  head: { twist: -78 },
  ...bothLegs(wide(38)),
  armL: { upper: [0.12, 0.02, -1], fore: [0.05, 0.02, -1], hand: [0, 0.8, -0.6] },
  armR: { to: [15, 127, 10], bend: [-0.2, 0.15, 1], hand: [0.2, 0, -1], fist: true },
}

const pressUp: PoseSpec = {
  hip: [0, 91, 0],
  ...bothLegs(shoulderWidth),
  armR: { to: [4, 191, 13], bend: [-0.2, 0, 1], hand: [0.3, 0.15, -1] },
  armL: { to: [6, 92, -27], bend: [-1, 0, -0.5], hand: [1, 0, -0.45] },
}

const openArms: ArmSpec = { upper: [-0.22, -1, 0.42], fore: [-0.1, -1, 0.5], hand: [0, -0.8, 0.7] }
const look = (twist: number): PoseSpec => ({
  hip: [0, 91, 0],
  chest: { pitch: -3 },
  head: { pitch: 0, twist },
  ...both(openArms, foot(0, 15, { toes: [1, 0, 0.3] })),
})

/** Leaning right: the right hand presses near the knee and the left slides up its thigh. */
const sway = (z: number, pitch: number, side: number, near = 0.72, far = near): PoseSpec => ({
  hip: [-10, 66, z],
  pelvis: { pitch, side },
  ...bothLegs(wide(42)),
  armR: { onThigh: near, bend: [-0.3, 0.2, 1] },
  armL: { onThigh: far, bend: [-0.3, 0.2, -1] },
})

const fistAtWaist: ArmSpec = { to: [6, 93, 21], bend: [-1, 0, 0.25], hand: [1, 0, 0], fist: true }
const horse = { hip: [-4, 77, 0] as const, ...bothLegs(foot(0, 32, { toes: [1, 0, 0.2], bend: [1, 0, 0.45] })) }
const punch: PoseSpec = {
  ...horse,
  armR: { upper: [1, -0.05, -0.28], fore: [1, 0, -0.3], fist: true },
  armL: { ...bothArms(fistAtWaist).armL },
}

const lifted = foot(0, 6, { heelUp: 36 })

export const qigongPoses: Record<string, Illustration> = {
  'hold-up-sky': {
    camera: { turn: 90, tilt: 6 },
    work: ['shoulders', 'lats'],
    move: 2,
    rest: 0.7,
    order: [0, 1, 2, 3],
    key: 2,
    arrows: [
      { joint: 'wristR', on: [0, 1], shift: [-30, 0] },
      { joint: 'wristL', on: [0, 1], shift: [30, 0] },
      { joint: 'wristR', on: [2] },
      { joint: 'wristL', on: [2] },
    ],
    poses: [
      pose('Hands in front of the belly', { hip: [0, 91, 0], ...both(bellyHands, shoulderWidth) }),
      pose('Raise past the chest', {
        hip: [0, 91, 0],
        ...both({ to: [18, 126, 9], bend: [-0.3, -0.3, 1], hand: [0.15, 0.1, -1] }, shoulderWidth),
      }),
      pose('Palms up, press overhead', {
        hip: [0, 91, 0],
        ...both({ to: [4, 192, 12], bend: [-0.2, 0, 1], hand: [0, 0.25, -1] }, shoulderWidth),
      }),
      pose('Lower out to the sides', {
        hip: [0, 91, 0],
        ...both({ upper: [0.05, -0.1, 1], fore: [0.1, -0.15, 1] }, shoulderWidth),
      }),
    ],
  },
  'draw-the-bow': {
    camera: { turn: 90, tilt: 6 },
    work: ['chest', 'quads'],
    move: 1.8,
    rest: 0.8,
    order: [0, 1, 0, 2],
    key: 1,
    arrows: [
      { joint: 'wristL', on: [0] },
      { joint: 'elbowR', on: [0], shift: [-6, -12] },
    ],
    poses: [
      pose('Wrists crossed at the chest', bowCentre),
      pose('Draw to the left', bowLeft),
      pose('Draw to the right', mirror(bowLeft)),
    ],
  },
  'separate-heaven-earth': {
    camera: { turn: 90, tilt: 6 },
    work: ['obliques', 'lats'],
    move: 1.9,
    rest: 0.9,
    order: [0, 1, 0, 2],
    key: 1,
    arrows: [
      { joint: 'wristR', on: [0], shift: [-24, 0] },
      { joint: 'wristL', on: [0], shift: [10, 6] },
    ],
    poses: [
      pose('Hands in front of the belly', { hip: [0, 91, 0], ...both(bellyHands, shoulderWidth) }),
      pose('Right palm up, left palm down', pressUp),
      pose('Left palm up, right palm down', mirror(pressUp)),
    ],
  },
  'look-back': {
    camera: { turn: 90, tilt: 6 },
    work: ['neck', 'chest'],
    move: 1.7,
    rest: 0.9,
    order: [0, 1, 2, 1, 3, 1],
    key: 2,
    arrows: [
      { joint: 'wristR', on: [0], shift: [-10, 0] },
      { joint: 'wristL', on: [0], shift: [10, 0] },
      { joint: 'face', on: [1], shift: [0, -17] },
    ],
    poses: [
      pose('Stand tall', { hip: [0, 91, 0], ...both(hanging, foot(0, 15, { toes: [1, 0, 0.3] })) }),
      pose('Palms outward, chest open', look(0)),
      pose('Look over the right shoulder', look(76)),
      pose('Look over the left shoulder', look(-76)),
    ],
  },
  'sway-head-tail': {
    camera: { turn: 78, tilt: 10 },
    work: ['obliques', 'outer-hips', 'quads'],
    move: 1.7,
    rest: 0.4,
    order: [0, 1, 2, 3],
    key: 1,
    arrows: [{ joint: 'head', on: [0, 1, 2], shift: [0, -20] }],
    poses: [
      pose('Wide stance, hands on thighs', sway(0, 14, 0, 0.62)),
      pose('Lean to one side', sway(5, 34, 36, 0.7, 0.3)),
      pose('Sweep low across the front', sway(0, 66, 0)),
      pose('Over to the other side', mirror(sway(5, 34, 36, 0.7, 0.3))),
    ],
  },
  'hands-down-legs': {
    camera: { turn: 0, tilt: 6 },
    work: ['hamstrings', 'calves', 'lower-back'],
    move: 2,
    rest: 0.7,
    order: [0, 1, 2],
    key: 1,
    arrows: [
      { joint: 'wristR', on: [0], shift: [-10, 0] },
      { joint: 'wristR', on: [1], shift: [0, 8] },
    ],
    poses: [
      pose('Hands on the lower back', {
        hip: [0, 91, 0],
        ...both({ to: [-13, 104, 9], bend: [-1, 0, 0.8], hand: [0.1, -1, -0.1] }, foot(0, 14)),
      }),
      pose('Slide down the back of the legs', {
        hip: [-12, 87, 0],
        pelvis: { pitch: 55 },
        chest: { pitch: 112 },
        head: { pitch: 130 },
        ...both({ to: [-9, 60, 13], bend: [-0.3, 0.6, 1], hand: [0.25, -1, 0] }, foot(0, 14)),
      }),
      pose('Around to the front, knees soft', {
        hip: [-15, 82, 0],
        pelvis: { pitch: 82 },
        chest: { pitch: 146 },
        head: { pitch: 160 },
        ...both({ to: [21, 20, 13], bend: [0.2, 0.3, 1], hand: [0.1, -1, 0] }, foot(0, 14)),
      }),
    ],
  },
  'punch-steady-gaze': {
    camera: { turn: 30, tilt: 12 },
    work: ['quads', 'forearms'],
    move: 1.4,
    rest: 0.7,
    order: [0, 1, 2, 0, 3],
    key: 1,
    arrows: [{ joint: 'wristR', on: [0], shift: [0, -8] }],
    poses: [
      pose('Fists at the waist', { ...horse, ...bothArms(fistAtWaist) }),
      pose('Punch slowly, palm turns down', punch),
      pose('Open the hand, then grab', { ...punch, armR: { ...punch.armR, fist: false } }),
      pose('Back to the waist, then the left', mirror(punch)),
    ],
  },
  'rise-drop-heels': {
    camera: { turn: 0, tilt: 6 },
    work: ['calves', 'soleus'],
    move: 1.1,
    rest: 0.9,
    arrows: [{ joint: 'heelR', on: [0], shift: [-13, 2] }],
    poses: [
      pose('Feet flat, arms relaxed', { hip: [2, 91.5, 0], ...both(hanging, foot(0, 7)) }),
      pose('Rise onto the balls of the feet', {
        hip: [ankleAt(lifted)[0] + 1, ankleAt(lifted)[1] + 83.7, 0],
        ...both({ upper: dir(-4, 8), fore: dir(5, 4) }, { ...lifted, floor: [0, 7] }),
      }),
    ],
  },
}
