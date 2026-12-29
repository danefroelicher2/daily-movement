import { gripOf } from '../render'
import { both, bothArms, dir, mirror, type ArmSpec, type PoseSpec } from '../skeleton'
import type { Illustration } from '../types'
import { lerp } from '../vec'
import { foot, pose } from './common'
import { BAR, bench, cableStack, highBar, neutral, oneWeight, pair, seated, X, Y } from './gear'

const grip = (z: number, bend: ArmSpec['bend']): ArmSpec => ({ to: [10, BAR - 5.5, z], bend, hand: Y, fist: true })
const hang = (arm: ArmSpec): PoseSpec => ({ hip: [2, BAR - 108.5, 0], ...both(arm, { thigh: dir(4), shin: dir(-14), toes: dir(40) }) })
const top = (arm: ArmSpec): PoseSpec => ({
  hip: [-3, BAR - 59, 0],
  pelvis: { pitch: -5 },
  head: { pitch: -8 },
  ...both(arm, { thigh: dir(6), shin: dir(-20), toes: dir(30) }),
})

const oneArm = (armR: ArmSpec): PoseSpec => ({
  hip: [-14, 90, 0],
  pelvis: { pitch: 80 },
  head: { pitch: 72 },
  armL: { to: [36, 49, -15], bend: [-1, 0, -0.2], hand: X },
  armR,
  legL: { thigh: dir(14), shin: dir(-92), toes: [-1, -0.35, 0] },
  legR: foot(-10, 20),
})

const hinge = { hip: [-24, 82.5, 0] as const, pelvis: { pitch: 60 }, head: { pitch: 48 } }
const face = { hip: [0, 10, 0] as const, pelvis: { pitch: 90 } }
const prone = { thigh: [-1, -0.03, 0] as const, shin: [-1, -0.05, 0] as const, toes: [-1, -0.3, 0] as const }

const stride: PoseSpec = {
  hip: [0, 86.5, 0],
  ...bothArms({ upper: dir(0, 8), fore: dir(4, 4), hand: [0, -1, 0], fist: true }),
  legR: foot(27, 8, { toesUp: 16 }),
  legL: foot(-27, -8, { heelUp: 32 }),
}
const lying = { hip: [0, 53.5, 0] as const, pelvis: { pitch: -90 } }

export const morePullPoses: Record<string, Illustration> = {
  'chin-up': {
    camera: { turn: 60, tilt: 4 },
    work: ['biceps', 'lats'],
    supported: true,
    arrows: [{ joint: 'hip', on: [0], shift: [36, 0] }],
    props: () => highBar(48),
    poses: [
      pose('Hang, palms facing you', hang(grip(17, [0.4, -1, 0.3]))),
      pose('Chin over the bar', top(grip(17, [1, -1, 0.2]))),
    ],
  },
  'wide-pull-up': {
    camera: { turn: 90, tilt: 4 },
    work: ['lats', 'upper-back'],
    supported: true,
    arrows: [{ joint: 'hip', on: [0], shift: [38, 0] }],
    props: () => highBar(62),
    poses: [
      pose('Hands wider than the shoulders', { ...hang(grip(38, [-0.2, -1, 0.6])), hip: [2, BAR - 105, 0] }),
      pose('Pull the elbows down and wide', top(grip(38, [-0.2, -1, 0.4]))),
    ],
  },
  'one-arm-row': {
    camera: { turn: 10, tilt: 9 },
    work: ['lats:R', 'biceps:R'],
    arrows: [{ joint: 'elbowR', on: [0], shift: [-10, -8] }],
    props: (s) => [...bench(-50, 50, 45, 26), ...neutral(s).slice(3).map((p) => ({ ...p, bias: 10 }))],
    poses: [
      pose('Knee and hand on the bench', oneArm({ upper: [0.04, -1, 0.15], fore: [0.04, -1, 0.05], fist: true })),
      pose('Pull the elbow toward the hip', oneArm({ upper: [-0.95, 0.15, 0.2], fore: [0.1, -1, 0.05], fist: true })),
    ],
  },
  'bent-over-row': {
    camera: { turn: 14, tilt: 8 },
    work: ['upper-back', 'lats'],
    arrows: [{ joint: 'elbowR', on: [0], shift: [-12, -4] }],
    props: pair(X),
    poses: [
      pose('Hinge, arms long', { ...hinge, ...both({ upper: [0, -1, 0.06], fore: [0, -1, 0], fist: true }, foot(0, 10)) }),
      pose('Row to the lower ribs', { ...hinge, ...both({ upper: [-0.95, 0.05, 0.3], fore: [0.12, -1, -0.05], fist: true }, foot(0, 10)) }),
    ],
  },
  'hammer-curl': {
    camera: { turn: 18, tilt: 7 },
    work: ['biceps', 'forearms'],
    arrows: [{ joint: 'wristR', on: [0], shift: [10, 6] }],
    props: neutral,
    poses: [
      pose('Arms straight, palms facing in', { hip: [0, 91, 0], ...both({ upper: dir(-2, 7), fore: dir(6, 5), fist: true }, foot(0, 10)) }),
      pose('Curl with the thumbs up', { hip: [0, 91, 0], ...both({ upper: dir(2, 7), fore: dir(140, 4), fist: true }, foot(0, 10)) }),
    ],
  },
  'prone-y-raise': {
    camera: { turn: 40, tilt: 30 },
    work: ['upper-back', 'rear-delts'],
    rest: 0.9,
    arrows: [{ joint: 'wristR', on: [0], shift: [10, -4] }],
    poses: [
      pose('Face down, arms in a Y', { ...face, ...both({ upper: [1, -0.1, 0.5], fore: [1, -0.06, 0.5] }, prone) }),
      pose('Lift the arms, thumbs up', {
        ...face,
        chest: { pitch: 82 },
        ...both({ upper: [1, 0.35, 0.5], fore: [1, 0.35, 0.5] }, prone),
      }),
    ],
  },
  'band-pull-apart': {
    camera: { turn: 66, tilt: 12 },
    work: ['rear-delts', 'upper-back'],
    arrows: [
      { joint: 'wristR', on: [0], shift: [-6, 10] },
      { joint: 'wristL', on: [0], shift: [6, 10] },
    ],
    props: (s) => [{ kind: 'line', points: [gripOf(s.armL), gripOf(s.armR)], width: 2.8, fit: true, bias: 20 }],
    poses: [
      pose('Band held at chest height', { hip: [0, 91, 0], ...both({ upper: [1, -0.05, -0.05], fore: [1, 0, -0.1], fist: true }, foot(0, 11)) }),
      pose('Pull it wide to the chest', { hip: [0, 91, 0], ...both({ upper: [0.1, -0.05, 1], fore: [0.2, 0, 1], fist: true }, foot(0, 11)) }),
    ],
  },
  'dumbbell-pullover': {
    camera: { turn: 6, tilt: 12 },
    work: ['lats', 'chest'],
    supported: true,
    arrows: [{ joint: 'wristR', on: [0], shift: [-4, -10] }],
    props: (s) => [...bench(-66, 14, 43.5), ...oneWeight(s, Y)],
    poses: [
      pose('One weight over the chest', { ...lying, ...both({ to: [-46, 103, 5], bend: [0, 0, 1], hand: Y, fist: true }, seated) }),
      pose('Reach back past the head', { ...lying, ...both({ to: [-97, 70, 5], bend: [0, 0.4, 1], hand: [-1, 0.2, 0], fist: true }, seated) }),
    ],
  },
  'seated-cable-row': {
    camera: { turn: 10, tilt: 9 },
    work: ['upper-back', 'lats'],
    supported: true,
    arrows: [{ joint: 'elbowR', on: [0], shift: [-6, -12] }],
    props: (s) => {
      const hands = lerp(gripOf(s.armL), gripOf(s.armR), 0.5)
      return [
        ...bench(-24, 22, 32, 32),
        { kind: 'box', at: [84, 34, 0], size: [6, 40, 40], tone: 'light', bias: -10, fit: true },
        cableStack(112),
        { kind: 'line', points: [hands, [106, 68, 0]], width: 1.8, bias: 8 },
        { kind: 'rod', from: [hands[0], hands[1], -7], to: [hands[0], hands[1], 7], r: 1.8, bias: 8 },
      ]
    },
    poses: [
      pose('Sit tall, arms long', {
        hip: [0, 42, 0],
        pelvis: { pitch: 10 },
        head: { pitch: 4 },
        ...both({ to: [59, 78, 6], bend: [0, -1, 0.5], hand: X, fist: true }, { to: [74, 34, 10], bend: [0, 1, 0.1], toes: [0.15, 1, 0] }),
      }),
      pose('Pull to the belly, chest proud', {
        hip: [0, 42, 0],
        pelvis: { pitch: -6 },
        ...both({ to: [12, 66, 7], bend: [-1, -0.4, 0.3], hand: X, fist: true }, { to: [74, 34, 10], bend: [0, 1, 0.1], toes: [0.15, 1, 0] }),
      }),
    ],
  },
  'straight-arm-pulldown': {
    camera: { turn: 0, tilt: 7 },
    work: ['lats'],
    arrows: [{ joint: 'wristR', on: [0], shift: [12, 6] }],
    props: (s) => {
      const hands = lerp(gripOf(s.armL), gripOf(s.armR), 0.5)
      return [
        cableStack(96),
        { kind: 'line', points: [[74, 190, 0], hands], width: 1.8, bias: -14 },
        { kind: 'rod', from: [hands[0], hands[1], -24], to: [hands[0], hands[1], 24], r: 1.8, fit: true, bias: 6 },
        { kind: 'rod', from: [74, 191, 0], to: [92, 191, 0], r: 2.4, tone: 'light', bias: -60, fit: true },
      ]
    },
    poses: [
      pose('Lean slightly, arms up and long', {
        hip: [-8, 89.5, 0],
        pelvis: { pitch: 18 },
        head: { pitch: 6 },
        ...both({ upper: dir(108), fore: dir(114), fist: true }, foot(0, 10)),
      }),
      pose('Sweep the bar to the thighs', {
        hip: [-8, 89.5, 0],
        pelvis: { pitch: 18 },
        head: { pitch: 6 },
        ...both({ upper: dir(4), fore: dir(14), fist: true }, foot(0, 10)),
      }),
    ],
  },
  'farmer-carry': {
    camera: { turn: 20, tilt: 7 },
    work: ['forearms', 'upper-back'],
    move: 0.7,
    rest: 0.05,
    arrows: [{ joint: 'ankleL', on: [0], shift: [0, 6] }],
    props: pair(X),
    poses: [pose('Tall posture, heavy hands', stride), pose('Short, quiet steps', mirror(stride))],
  },
}

