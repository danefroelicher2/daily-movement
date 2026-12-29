import { both, bothArms, bothLegs, dir, mirror, type ArmSpec, type LegSpec, type PoseSpec } from '../skeleton'
import type { Illustration } from '../types'
import type { V } from '../vec'
import { foot, hanging, pose } from './common'
import { X, Y } from './gear'

const width = foot(0, 17, { toes: [1, 0, 0.2] })
const wide: LegSpec = foot(0, 32, { toes: [1, 0, 0.3], bend: [1, 0, 0.5] })
const tall: V = [0, 91, 0]
const soft: V = [-4, 84, 0]
const tree: ArmSpec = { to: [31, 122, 9], bend: [-0.1, -0.5, 1], hand: [0.15, 0, -1] }

const rainbow: PoseSpec = {
  hip: [-3, 86, 6],
  chest: { side: -14 },
  head: { side: -8, twist: -40 },
  ...bothLegs(foot(0, 26, { toes: [1, 0, 0.3], bend: [1, 0, 0.4] })),
  armR: { to: [6, 186, -6], bend: [0, 0.3, 1], hand: [0, -0.3, -1] },
  armL: { upper: [0.1, -0.02, -1], fore: [0.05, 0.02, -1], hand: [0, 0.1, -1] },
}
const clouds: PoseSpec = {
  hip: [-4, 82, 6],
  pelvis: { twist: 12 },
  chest: { twist: 36 },
  head: { twist: 40 },
  ...bothLegs(foot(0, 26, { toes: [1, 0, 0.2], bend: [1, 0, 0.4] })),
  armR: { to: [24, 143, 28], bend: [0, -1, 0.6], hand: [-0.5, 0.8, -0.5] },
  armL: { to: [26, 103, 18], bend: [0.2, -1, -0.8], hand: [0.4, 0, 1] },
}
const staggered = { legR: foot(20, 12), legL: foot(-34, -12, { heelUp: 28, bend: X, toes: [1, 0, -0.35] }) }
const back = { legR: foot(20, 12, { toesUp: 14 }), legL: foot(-34, -12, { toes: [1, 0, -0.35] }) }

const wrap: PoseSpec = {
  hip: [-2, 88, 0],
  pelvis: { twist: 16 },
  chest: { twist: 48 },
  head: { twist: 54 },
  ...bothLegs(width),
  armL: { to: [17, 100, 22], bend: [0.6, -0.2, -1], hand: [-0.3, 0, 1] },
  armR: { to: [-20, 102, 3], bend: [-0.6, -0.2, 1], hand: [0.1, 0, -1] },
}
const crane: PoseSpec = {
  hip: [0, 91, 3],
  ...bothArms({ upper: [0.05, 0.12, 1], fore: [0.05, 0.3, 1], hand: [0, -0.5, 1] }),
  legR: foot(0, 5),
  legL: { thigh: dir(86), shin: dir(-4), toes: [0.7, -0.7, 0] },
}

export const moreQigongPoses: Record<string, Illustration> = {
  'raise-the-arms': {
    camera: { turn: 32, tilt: 6 },
    work: ['shoulders', 'quads'],
    move: 2,
    rest: 0.4,
    arrows: [{ joint: 'wristR', on: [0], shift: [10, 0] }],
    poses: [
      pose('Arms hang, knees soft', { hip: soft, ...both({ upper: dir(8, 4), fore: dir(16, 2) }, width) }),
      pose('Inhale, wrists float to the shoulders', { hip: tall, ...both({ upper: dir(80, 2), fore: dir(92, 1), hand: [1, -0.6, 0] }, width) }),
    ],
  },
  'stand-like-a-tree': {
    camera: { turn: 42, tilt: 16 },
    work: ['quads', 'shoulders'],
    move: 2,
    rest: 2.4,
    arrows: [{ joint: 'wristR', on: [0], shift: [-4, 0] }],
    poses: [
      pose('Feet shoulder-width, arms down', { hip: tall, ...both(hanging, width) }),
      pose('Hold a large ball of air', { hip: soft, ...both(tree, width) }),
    ],
  },
  'horse-stance': {
    camera: { turn: 74, tilt: 9 },
    work: ['quads', 'glutes'],
    move: 1.8,
    rest: 2,
    arrows: [{ joint: 'hip', on: [0], shift: [-36, 0] }],
    poses: [
      pose('Wide stance, fists at the waist', { hip: [-2, 85, 0], ...both({ to: [6, 101, 21], bend: [-1, 0, 0.25], hand: X, fist: true }, wide) }),
      pose('Sink straight down and stay', { hip: [-10, 62, 0], pelvis: { pitch: 6 }, ...both({ to: [5, 77, 21], bend: [-1, 0, 0.25], hand: X, fist: true }, wide) }),
    ],
  },
  'open-the-chest': {
    camera: { turn: 58, tilt: 7 },
    work: ['chest', 'shoulders'],
    move: 2,
    rest: 0.5,
    arrows: [
      { joint: 'wristR', on: [0], shift: [-6, 10] },
      { joint: 'wristL', on: [0], shift: [6, 10] },
    ],
    poses: [
      pose('Arms ahead, palms facing', { hip: soft, ...both({ upper: [1, -0.05, 0], fore: [1, 0.05, -0.05] }, width) }),
      pose('Inhale and open wide', { hip: tall, chest: { pitch: -4 }, ...both({ upper: [0.15, -0.02, 1], fore: [0.3, 0.08, 1] }, width) }),
    ],
  },
  'swing-the-rainbow': {
    camera: { turn: 90, tilt: 6 },
    work: ['obliques', 'shoulders'],
    move: 2.2,
    rest: 0.5,
    order: [0, 1, 0, 2],
    key: 1,
    arrows: [{ joint: 'wristL', on: [0], shift: [8, 0] }],
    poses: [
      pose('Both arms overhead', { hip: [0, 89, 0], ...both({ upper: [0.1, 1, 0.3], fore: [0.05, 1, 0.05] }, foot(0, 26, { toes: [1, 0, 0.3] })) }),
      pose('Paint an arc to one side', rainbow),
      pose('And across to the other', mirror(rainbow)),
    ],
  },
  'cloud-hands': {
    camera: { turn: 78, tilt: 7 },
    work: ['obliques', 'shoulders', 'quads'],
    move: 2.4,
    rest: 0.3,
    order: [0, 1],
    key: 0,
    arrows: [{ joint: 'wristR', on: [0], shift: [0, -8] }],
    poses: [pose('One hand high, one low, turn the waist', clouds), pose('Hands trade places, turn back', mirror(clouds))],
  },
  'push-the-mountains': {
    camera: { turn: 22, tilt: 7 },
    work: ['chest', 'triceps', 'quads'],
    move: 2,
    rest: 0.7,
    arrows: [{ joint: 'wristR', on: [0], shift: [0, -10] }],
    poses: [
      pose('Palms at the chest', { hip: tall, ...both({ to: [17, 124, 14], bend: [-0.7, -0.7, 0.8], hand: Y }, width) }),
      pose('Exhale and press forward', { hip: soft, ...both({ to: [47, 126, 14], bend: [0, -1, 0.5], hand: Y }, width) }),
    ],
  },
  'scoop-the-sea': {
    camera: { turn: 20, tilt: 7 },
    work: ['quads', 'chest', 'lower-back'],
    move: 2.2,
    rest: 0.6,
    arrows: [{ joint: 'wristR', on: [0], shift: [16, 0] }],
    poses: [
      pose('Lean into the front leg, scoop low', { hip: [4, 72, 0], pelvis: { pitch: 40 }, head: { pitch: 44 }, ...both({ to: [38, 66, 4], bend: [-0.3, -0.4, 1], hand: [0.4, -0.3, -1] }, width), ...staggered }),
      pose('Sit back, open the arms to the sky', { hip: [-22, 82, 0], pelvis: { pitch: -8 }, head: { pitch: -24 }, ...both({ upper: [0.25, 0.75, 0.75], fore: [0.1, 1, 0.45] }, width), ...back }),
    ],
  },
  'flying-dove': {
    camera: { turn: 34, tilt: 7 },
    work: ['chest', 'upper-back', 'calves'],
    move: 2,
    rest: 0.5,
    arrows: [{ joint: 'wristR', on: [0], shift: [-4, 10] }],
    poses: [
      pose('Weight back, arms open like wings', { hip: [-22, 82, 0], ...both({ upper: [0.05, -0.05, 1], fore: [0.3, 0.12, 1] }, width), ...back }),
      pose('Shift forward, hands come together', { hip: [8, 82, 0], pelvis: { pitch: 4 }, ...both({ upper: [1, -0.15, 0], fore: [1, 0.05, -0.2] }, width), ...staggered }),
    ],
  },
  'swing-the-arms': {
    camera: { turn: 10, tilt: 6 },
    work: ['shoulders', 'quads'],
    move: 0.9,
    rest: 0.1,
    arrows: [{ joint: 'wristR', on: [0], shift: [8, 0] }],
    poses: [
      pose('Let the arms fall back', { hip: [-5, 82, 0], pelvis: { pitch: 6 }, ...both({ upper: dir(-34, 4), fore: dir(-28, 3) }, width) }),
      pose('Swing up to shoulder height', { hip: tall, ...both({ upper: dir(86, 2), fore: dir(90, 1) }, width) }),
    ],
  },
  'knock-the-door-of-life': {
    camera: { turn: 88, tilt: 8 },
    work: ['obliques', 'lower-back'],
    move: 0.9,
    rest: 0.15,
    order: [0, 1, 0, 2],
    key: 1,
    arrows: [{ joint: 'wristL', on: [0], shift: [8, 10] }],
    poses: [
      pose('Loose arms, soft knees', { hip: [-2, 88, 0], ...both({ upper: dir(0, 16), fore: dir(4, 14) }, width) }),
      pose('Turn, arms wrap and tap', wrap),
      pose('Turn the other way', mirror(wrap)),
    ],
  },
  'crane-balance': {
    camera: { turn: 66, tilt: 7 },
    work: ['ankles', 'outer-hips', 'shoulders'],
    move: 1.9,
    rest: 1.1,
    order: [0, 1, 0, 2],
    key: 1,
    arrows: [{ joint: 'wristR', on: [0], shift: [-10, 0] }],
    poses: [
      pose('Feet close, arms down', { hip: [0, 91, 0], ...both(hanging, foot(0, 7)) }),
      pose('Lift a knee, spread the wings', crane),
      pose('Lower, then the other side', mirror(crane)),
    ],
  },
  'gather-the-qi': {
    camera: { turn: 88, tilt: 6 },
    work: ['shoulders', 'lats'],
    move: 2.1,
    rest: 0.5,
    order: [0, 1, 2, 3],
    key: 1,
    arrows: [
      { joint: 'wristR', on: [0, 1], shift: [-10, 0] },
      { joint: 'wristL', on: [0, 1], shift: [10, 0] },
      { joint: 'wristR', on: [2] },
    ],
    poses: [
      pose('Arms at the sides, palms up', { hip: tall, ...both({ upper: dir(4, 22), fore: dir(8, 20) }, width) }),
      pose('Inhale, sweep out and up', { hip: tall, ...both({ upper: [0.1, 0.2, 1], fore: [0.05, 0.35, 1] }, width) }),
      pose('Hands meet above the head', { hip: tall, ...both({ to: [8, 190, 9], bend: [0, 0, 1], hand: [0.2, 0.4, -1] }, width) }),
      pose('Exhale, press down past the belly', { hip: soft, ...both({ to: [22, 96, 9], bend: [-0.4, 0, 1], hand: [0.3, 0, -1] }, width) }),
    ],
  },
}
