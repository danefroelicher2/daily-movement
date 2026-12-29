import { both, bothLegs, dir, mirror, type ArmSpec, type LegSpec, type PoseSpec } from '../skeleton'
import type { Illustration } from '../types'
import type { V } from '../vec'
import { allFours, foot, handOnFloor, pose, supine } from './common'
import { BAR, behindHead, highBar, X, Y } from './gear'
import { fromKnees, plank } from './morePush'

const flatArms: ArmSpec = { upper: [1, -0.12, 0.2], fore: [1, -0.05, 0.05] }
const forearm: ArmSpec = { upper: [0.02, -1, 0], fore: [1, -0.02, -0.1] }
const tabletop: LegSpec = { thigh: dir(180), shin: dir(92), toes: [0.1, 1, 0] }
const feetDown = foot(38, 11, { bend: Y })
const wideToes = foot(-91.2, 17, { heelUp: 70 })
const straightArm: ArmSpec = { to: [49, 4, 17], bend: [-1, 0, 0.4], hand: X }

const tap: PoseSpec = { ...plank(17.8, straightArm, wideToes), armR: { to: [54, 48, -10], bend: [0.2, -1, 0.6], hand: [0, 0.6, -1] } }
const climb: PoseSpec = { ...plank(17.8, straightArm), legR: { thigh: [0.8, -0.42, 0], shin: [-1, 0, 0], toes: [-0.5, -1, 0] } }

const curlUp = { hip: [0, 10, 0] as V, pelvis: { pitch: -90 }, chest: { pitch: -58 } }
const bicycle: PoseSpec = {
  ...curlUp,
  chest: { pitch: -60, twist: -30 },
  head: { pitch: -48 },
  ...behindHead({ ...curlUp, chest: { pitch: -60, twist: -30 } }, 0.8),
  legL: { thigh: [-0.4, 0.92, 0], shin: [0.95, 0.1, 0], toes: [0.6, 0.8, 0] },
  legR: { thigh: [1, 0.28, 0], shin: [1, 0.24, 0], toes: [0.8, 0.6, 0] },
}

const sitBack = { hip: [0, 10, 0] as V, pelvis: { pitch: -36 }, head: { pitch: -12 } }
const twist: PoseSpec = {
  ...sitBack,
  chest: { pitch: -30, twist: 40 },
  head: { pitch: -10, twist: 30 },
  armR: { to: [2, 32, 27], bend: [-0.6, -0.4, 1], hand: [0.6, -0.4, 0.5] },
  armL: { to: [6, 34, 22], bend: [0.4, -1, 0], hand: [0.6, -0.4, 0.5] },
  ...bothLegs(foot(44, 9, { bend: Y })),
}

const prone = (lift: number): LegSpec => ({ thigh: [-1, lift, 0.04], shin: [-1, lift, 0.04], toes: [-1, lift - 0.2, 0] })
const grip: ArmSpec = { to: [10, BAR - 5.5, 22], bend: [-0.25, -1, 0.5], hand: Y, fist: true }

export const moreCorePoses: Record<string, Illustration> = {
  plank: {
    camera: { turn: 0, tilt: 9 },
    work: ['core', 'shoulders'],
    rest: 1.8,
    arrows: [{ joint: 'hip', on: [0], shift: [0, -22] }],
    poses: [
      pose('Elbows under shoulders, knees down', fromKnees(-44, 17.3, forearm)),
      pose('Knees up, one straight line', plank(7.3, forearm)),
    ],
  },
  'shoulder-tap': {
    camera: { turn: 32, tilt: 11 },
    work: ['core', 'obliques', 'shoulders'],
    order: [0, 1, 0, 2],
    key: 1,
    arrows: [{ joint: 'wristR', on: [0], shift: [-6, 0] }],
    poses: [
      pose('High plank, feet wide', plank(17.8, straightArm, wideToes)),
      pose('Tap the opposite shoulder', tap),
      pose('Switch, hips still', mirror(tap)),
    ],
  },
  'mountain-climber': {
    camera: { turn: 0, tilt: 9 },
    work: ['core', 'hip-flexors'],
    move: 0.5,
    rest: 0.25,
    order: [0, 1],
    arrows: [{ joint: 'kneeL', on: [0], shift: [0, 12] }],
    poses: [pose('High plank, one knee in', climb), pose('Switch legs', mirror(climb))],
  },
  'bear-hold': {
    camera: { turn: 0, tilt: 9 },
    work: ['core', 'quads'],
    rest: 1.8,
    arrows: [{ joint: 'kneeR', on: [0], shift: [-10, -8] }],
    poses: [
      pose('Hands and knees, toes tucked', { ...allFours, ...bothLegs({ thigh: dir(0), shin: [-0.96, 0.27, 0], toes: [-0.3, -1, 0] }) }),
      pose('Float the knees an inch', {
        ...allFours,
        hip: [0, 51.5, 0],
        pelvis: { pitch: 84 },
        ...both(handOnFloor, foot(-51, 8.5, { heelUp: 74, bend: [1, -1, 0] })),
      }),
    ],
  },
  'reverse-plank': {
    camera: { turn: 0, tilt: 9 },
    work: ['glutes', 'shoulders', 'core'],
    rest: 1.4,
    arrows: [{ joint: 'hip', on: [0], shift: [10, -22] }],
    poses: [
      pose('Sit, hands behind the hips', {
        hip: [-5, 10, 0],
        pelvis: { pitch: -30 },
        head: { pitch: -8 },
        ...both({ to: [-50, 4, 20], bend: [-1, 0, 0.2], hand: [-1, 0, 0.3] }, { to: [78, 8, 8.5], bend: Y, toes: [0.25, 1, 0] }),
      }),
      pose('Press the hips up', {
        hip: [-0.5, 37.4, 0],
        pelvis: { pitch: -69.5 },
        head: { pitch: -50 },
        ...both({ to: [-50, 4, 20], bend: [-1, 0, 0.2], hand: [-1, 0, 0.3] }, { to: [78, 8, 8.5], bend: Y, toes: [0.25, 1, 0] }),
      }),
    ],
  },
  crunch: {
    camera: { turn: 0, tilt: 9 },
    work: ['core'],
    arrows: [{ joint: 'head', on: [0], shift: [-6, -14] }],
    poses: [
      pose('Knees bent, hands behind the head', { ...supine, ...behindHead(supine, 0.7), ...bothLegs(feetDown) }),
      pose('Curl the shoulder blades up', { ...curlUp, head: { pitch: -46 }, ...behindHead(curlUp, 0.7), ...bothLegs(feetDown) }),
    ],
  },
  'reverse-crunch': {
    camera: { turn: 0, tilt: 9 },
    work: ['core'],
    arrows: [{ joint: 'kneeR', on: [0], shift: [0, -14] }],
    poses: [
      pose('Knees over hips, arms down', { ...supine, ...both(flatArms, tabletop) }),
      pose('Curl the hips off the floor', {
        hip: [-5, 25, 0],
        pelvis: { pitch: -122 },
        chest: { pitch: -96 },
        head: { pitch: -90 },
        ...both(flatArms, { thigh: [-0.72, 0.7, 0], shin: [0.7, 0.7, 0], toes: [0.2, 1, 0] }),
      }),
    ],
  },
  'leg-raise': {
    camera: { turn: 0, tilt: 9 },
    work: ['core', 'hip-flexors'],
    move: 1.5,
    key: 1,
    arrows: [{ joint: 'ankleR', on: [0], shift: [8, 0] }],
    poses: [
      pose('Legs to the ceiling', { ...supine, ...both(flatArms, { thigh: [0.05, 1, 0], shin: [0.05, 1, 0], toes: [0.6, 0.8, 0] }) }),
      pose('Lower while the back stays flat', { ...supine, ...both(flatArms, { thigh: [1, 0.2, 0], shin: [1, 0.18, 0], toes: [0.9, 0.5, 0] }) }),
    ],
  },
  'bicycle-crunch': {
    camera: { turn: 16, tilt: 14 },
    work: ['core', 'obliques'],
    move: 0.9,
    rest: 0.4,
    order: [0, 1],
    arrows: [{ joint: 'kneeR', on: [0], shift: [0, -10] }],
    poses: [pose('Elbow toward the opposite knee', bicycle), pose('Switch slowly', mirror(bicycle))],
  },
  'russian-twist': {
    camera: { turn: 34, tilt: 12 },
    work: ['obliques', 'core'],
    order: [0, 1, 0, 2],
    key: 1,
    arrows: [{ joint: 'wristR', on: [0], shift: [0, 12] }],
    poses: [
      pose('Lean back, chest lifted', {
        ...sitBack,
        ...both({ to: [12, 44, 4], bend: [0, -0.5, 1], hand: [1, 0.2, -0.3] }, foot(44, 9, { bend: Y })),
      }),
      pose('Turn the ribs to one side', twist),
      pose('Turn to the other', mirror(twist)),
    ],
  },
  'boat-hold': {
    camera: { turn: 0, tilt: 9 },
    work: ['core', 'hip-flexors'],
    rest: 1.8,
    arrows: [{ joint: 'ankleR', on: [0], shift: [8, 0] }],
    poses: [
      pose('Sit tall, feet down', { hip: [0, 10, 0], pelvis: { pitch: -20 }, head: { pitch: -4 }, ...both({ to: [23, 38, 17], bend: [-0.4, -1, 0.3], hand: X }, foot(44, 9, { bend: Y })) }),
      pose('Balance in a V', { hip: [0, 10, 0], pelvis: { pitch: -36 }, head: { pitch: -14 }, ...both({ upper: [1, -0.2, 0], fore: [1, 0.08, 0] }, { thigh: [0.76, 0.65, 0], shin: [0.8, 0.6, 0], toes: [0.7, 0.72, 0] }) }),
    ],
  },
  superman: {
    camera: { turn: 0, tilt: 10 },
    work: ['lower-back', 'glutes'],
    rest: 1.1,
    arrows: [
      { joint: 'wristR', on: [0], shift: [8, -4] },
      { joint: 'ankleR', on: [0], shift: [-8, -4] },
    ],
    poses: [
      pose('Face down, arms long', { hip: [0, 10, 0], pelvis: { pitch: 90 }, ...both({ upper: [1, -0.1, 0.1], fore: [1, -0.05, 0] }, prone(-0.04)) }),
      pose('Lift the chest and legs together', { hip: [0, 10, 0], pelvis: { pitch: 86 }, chest: { pitch: 70 }, head: { pitch: 66 }, ...both({ upper: [1, 0.3, 0.1], fore: [1, 0.35, 0] }, prone(0.2)) }),
    ],
  },
  'hanging-knee-raise': {
    camera: { turn: 42, tilt: 5 },
    work: ['core', 'hip-flexors'],
    supported: true,
    arrows: [{ joint: 'kneeR', on: [0], shift: [12, 0] }],
    props: () => highBar(50),
    poses: [
      pose('Hang still', { hip: [2, BAR - 108.5, 0], ...both(grip, { thigh: dir(4), shin: dir(-14), toes: dir(40) }) }),
      pose('Knees up, tail tucks under', { hip: [6, BAR - 107.5, 0], pelvis: { pitch: -12 }, chest: { pitch: 2 }, ...both(grip, { thigh: dir(108), shin: dir(10), toes: dir(80) }) }),
    ],
  },
}
