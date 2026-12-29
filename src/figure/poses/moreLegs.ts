import { both, bothArms, bothLegs, dir, mirror, solve, type ArmSpec, type LegSpec, type PoseSpec } from '../skeleton'
import type { Illustration } from '../types'
import type { V } from '../vec'
import { allFours, foot, hanging, kneelingLeg, pose, supine, wall } from './common'
import { behindHead, bench, dumbbell, oneWeight, pair, seat, X, Y, Z } from './gear'

const reachFwd: ArmSpec = { upper: dir(84, 2), fore: dir(88, -4) }
const clasp = (hip: V, pitch: number): ArmSpec => {
  const t = (pitch * Math.PI) / 180
  return { to: [hip[0] + 40 * Math.sin(t) + 20 * Math.cos(t), hip[1] + 36 * Math.cos(t) - 6 * Math.sin(t), hip[2] + 4], bend: [0, -1, 0.7], hand: [0.4, 0.8, -0.5], fist: true }
}
const claspBoth = (hip: V, pitch: number) => {
  const r = clasp(hip, pitch)
  return { armR: r, armL: { ...r, to: [r.to![0], r.to![1], hip[2] - 4] as V, bend: [0, -1, -0.7] as V, hand: [0.4, 0.8, 0.5] as V } }
}
const squatFoot = foot(0, 17, { toes: [1, 0, 0.35], bend: [1, 0.1, 0.45] })
const carry: ArmSpec = { upper: dir(0, 7), fore: dir(4, 3), hand: [0, -1, 0], fist: true }
const back = foot(-91, -9, { heelUp: 60, bend: [1, 0, 0] })
const sumo = foot(0, 40, { toes: [0.75, 0, 0.6], bend: [0.7, 0, 0.75] })

const benched: LegSpec = { to: [-76, 50, -8.5], bend: [0.5, -1, 0], toes: [-1, -0.25, 0] }
const onBox: LegSpec = { to: [22, 43, 9], bend: [1, 0.3, 0], toes: X }
const sideways = foot(0, 42, { toes: [1, 0, 0.15], bend: [1, 0, 0.3] })

const heel = foot(38, 11, { bend: Y })
const flatArms: ArmSpec = { upper: [1, -0.12, 0.2], fore: [1, -0.05, 0.05] }

const side = { hip: [0, 17.5, 0] as V, pelvis: { heading: 90, side: 81 } }
const sideArms = {
  armR: { upper: [-1, 0.12, 0.25], fore: [-1, 0, 0.1] } as ArmSpec,
  armL: { to: [-34, 5, 26], bend: [0.2, 1, 0.4], hand: [-0.3, 0, 1] } as ArmSpec,
}
const shut: PoseSpec = {
  ...side,
  ...sideArms,
  legR: { thigh: [0.6, -0.03, 0.8], shin: [0.75, -0.05, -0.65], toes: [0.6, 0, 0.8] },
  legL: { thigh: [0.6, -0.15, 0.8], shin: [0.75, -0.05, -0.65], toes: [0.6, 0, 0.8] },
}
const ankle = solve(shut).legL.ankle
const under: LegSpec = { thigh: [1, -0.02, 0.05], shin: [1, -0.02, -0.02], toes: [0.2, 0, 1] }

const balance: PoseSpec = {
  hip: [-10, 88, 0],
  pelvis: { pitch: 78 },
  head: { pitch: 64 },
  ...bothArms({ upper: [0, -1, 0.05], fore: [0, -1, 0], fist: true }),
  legR: foot(0, 4),
  legL: { thigh: dir(-84), shin: dir(-88), toes: [-0.2, -1, 0] },
}

export const moreLegsPoses: Record<string, Illustration> = {
  'bodyweight-squat': {
    camera: { turn: 26, tilt: 8 },
    work: ['quads', 'glutes'],
    arrows: [{ joint: 'hip', on: [0], shift: [-30, 4] }],
    poses: [
      pose('Stand tall', { hip: [-1, 91, 0], ...both({ upper: dir(6, 6), fore: dir(20, 2) }, squatFoot) }),
      pose('Sit down, arms forward', { hip: [-22, 42, 0], pelvis: { pitch: 30 }, head: { pitch: 6 }, ...both(reachFwd, squatFoot) }),
    ],
  },
  'split-squat': {
    camera: { turn: 0, tilt: 6 },
    work: ['quads:R', 'glutes:R'],
    arrows: [{ joint: 'hip', on: [0], shift: [-24, 0] }],
    props: pair(X),
    poses: [
      pose('Long split stance', { hip: [-36, 80, 0], pelvis: { pitch: 4 }, ...bothArms(carry), legR: foot(0, 9), legL: back }),
      pose('Drop straight down', { hip: [-37, 50.5, 0], pelvis: { pitch: 8 }, head: { pitch: 2 }, ...bothArms(carry), legR: foot(0, 9), legL: back }),
    ],
  },
  'bulgarian-split-squat': {
    camera: { turn: 0, tilt: 7 },
    work: ['quads:R', 'glutes:R'],
    arrows: [{ joint: 'hip', on: [0], shift: [-26, -4] }],
    props: (s) => [...bench(-104, -66, 42, 34), ...pair(X)(s)],
    poses: [
      pose('Back foot on a bench', { hip: [-26, 82, 0], pelvis: { pitch: 6 }, ...bothArms(carry), legR: foot(0, 9), legL: benched }),
      pose('Lower over the front foot', { hip: [-30, 52, 0], pelvis: { pitch: 16 }, head: { pitch: 4 }, ...bothArms(carry), legR: foot(0, 9), legL: benched }),
    ],
  },
  'step-up': {
    camera: { turn: 0, tilt: 8 },
    work: ['quads:R', 'glutes:R'],
    supported: true,
    arrows: [{ joint: 'hip', on: [0], shift: [-30, -10] }],
    props: () => [{ kind: 'box', at: [26, 17.5, 0], size: [44, 35, 46], tone: 'light', bias: -30, fit: true }],
    poses: [
      pose('Whole foot on the box', { hip: [-8, 88, 0], pelvis: { pitch: 10 }, head: { pitch: 2 }, ...bothArms(hanging), legR: onBox, legL: foot(-14, -9) }),
      pose('Drive up through that heel', { hip: [21, 126, 0], ...bothArms(hanging), legR: onBox, legL: { ...onBox, to: [22, 43, -9] } }),
    ],
  },
  'lateral-lunge': {
    camera: { turn: 78, tilt: 8 },
    work: ['quads:R', 'glutes:R'],
    arrows: [{ joint: 'hip', on: [0], shift: [-26, 0] }],
    order: [0, 1, 0, 2],
    key: 1,
    poses: [
      pose('Feet very wide', { hip: [-2, 84, 0], ...claspBoth([-2, 84, 0], 0), ...bothLegs(sideways) }),
      pose('Sit back over one leg', { hip: [-20, 52, 24], pelvis: { pitch: 34 }, head: { pitch: 8 }, ...claspBoth([-20, 52, 24], 34), ...bothLegs(sideways) }),
      pose('Then the other', mirror({ hip: [-20, 52, 24], pelvis: { pitch: 34 }, head: { pitch: 8 }, ...claspBoth([-20, 52, 24], 34), ...bothLegs(sideways) })),
    ],
  },
  'sumo-squat': {
    camera: { turn: 74, tilt: 8 },
    work: ['glutes', 'quads'],
    arrows: [{ joint: 'hip', on: [0], shift: [-34, 0] }],
    props: (s) => oneWeight(s, Y),
    poses: [
      pose('Wide stance, toes out', { hip: [-2, 83, 0], ...both({ to: [12, 82, 4], bend: [-0.3, 0, 1], hand: [0, -1, 0], fist: true }, sumo) }),
      pose('Sink with the chest tall', { hip: [-10, 50, 0], pelvis: { pitch: 14 }, head: { pitch: 2 }, ...both({ to: [14, 47, 4], bend: [-0.3, 0, 1], hand: [0, -1, 0], fist: true }, sumo) }),
    ],
  },
  'dumbbell-deadlift': {
    camera: { turn: 14, tilt: 7 },
    work: ['glutes', 'hamstrings', 'lower-back'],
    arrows: [{ joint: 'neck', on: [0], shift: [20, -8] }],
    key: 0,
    props: pair(X),
    poses: [
      pose('Hips back, weights by the shins', {
        hip: [-27, 58, 0],
        pelvis: { pitch: 50 },
        head: { pitch: 34 },
        ...both({ to: [8, 38, 21], bend: [-1, 0, 0.3], hand: [0, -1, 0], fist: true }, foot(0, 10)),
      }),
      pose('Push the floor away, stand tall', { hip: [0, 91, 0], ...both(carry, foot(0, 10)) }),
    ],
  },
  'single-leg-deadlift': {
    camera: { turn: 0, tilt: 6 },
    work: ['hamstrings:R', 'glutes:R'],
    arrows: [{ joint: 'ankleL', on: [0], shift: [-8, 6] }],
    props: pair(Z),
    poses: [
      pose('Stand on one leg', { hip: [0, 91, 0], ...bothArms({ to: [10, 89, 14], bend: [-1, 0, 0.4], hand: [0, -1, 0], fist: true }), legR: foot(0, 4), legL: { thigh: dir(8), shin: dir(-62), toes: dir(10) } }),
      pose('Tip forward, back leg long', balance),
    ],
  },
  'good-morning': {
    camera: { turn: 0, tilt: 6 },
    work: ['hamstrings', 'lower-back'],
    arrows: [{ joint: 'head', on: [0], shift: [14, -12] }],
    poses: [
      pose('Hands behind the head', { hip: [0, 91, 0], ...behindHead({ hip: [0, 91, 0] }), ...bothLegs(foot(0, 11)) }),
      pose('Hips back, long back', {
        hip: [-22, 84, 0],
        pelvis: { pitch: 70 },
        head: { pitch: 58 },
        ...behindHead({ hip: [-22, 84, 0], pelvis: { pitch: 70 } }),
        ...bothLegs(foot(0, 11)),
      }),
    ],
  },
  'hip-thrust': {
    camera: { turn: 0, tilt: 9 },
    work: ['glutes', 'hamstrings'],
    rest: 0.9,
    arrows: [{ joint: 'hip', on: [0], shift: [20, -18] }],
    props: (s) => [
      { kind: 'box', at: [-62, 17, 0], size: [32, 34, 60], tone: 'light', bias: -30, fit: true },
      ...dumbbell([s.hip[0] + s.pelvis.f[0] * 14, s.hip[1] + s.pelvis.f[1] * 14, 0], Z, 14),
    ],
    poses: [
      pose('Upper back on a bench', {
        hip: [-2, 21, 0],
        pelvis: { pitch: -63 },
        head: { pitch: -40 },
        ...both({ to: [-4, 38, 15], bend: [0, 0.2, 1], hand: [1, -0.2, -0.3] }, foot(38, 11, { bend: Y })),
      }),
      pose('Hips level with the shoulders', {
        hip: [2, 44, 0],
        pelvis: { pitch: -90 },
        head: { pitch: -66 },
        ...both({ to: [-1, 58, 15], bend: [0, 0.2, 1], hand: [1, -0.2, -0.3] }, foot(38, 11, { bend: Y })),
      }),
    ],
  },
  'single-leg-bridge': {
    camera: { turn: 0, tilt: 9 },
    work: ['glutes:R', 'hamstrings:R'],
    arrows: [{ joint: 'hip', on: [0], shift: [0, -20] }],
    poses: [
      pose('One foot down, one leg long', { ...supine, ...bothArms(flatArms), legR: heel, legL: { thigh: [0.75, 0.66, 0], shin: [0.75, 0.66, 0], toes: [-0.5, 0.8, 0] } }),
      pose('Lift until the body is one line', {
        hip: [-5, 33.7, 0],
        pelvis: { pitch: -115.7 },
        head: { pitch: -92 },
        ...bothArms({ upper: [1, -0.2, 0.2], fore: [1, -0.05, 0.05] }),
        legR: heel,
        legL: { thigh: [0.88, 0.47, 0], shin: [0.88, 0.47, 0], toes: [-0.45, 0.88, 0] },
      }),
    ],
  },
  'wall-sit': {
    camera: { turn: 0, tilt: 6 },
    work: ['quads'],
    rest: 1.8,
    arrows: [{ joint: 'hip', on: [0], shift: [30, 0] }],
    props: () => [wall(-11, true)],
    poses: [
      pose('Back on the wall, feet out', { hip: [0, 79, 0], ...both(hanging, foot(42, 10)) }),
      pose('Slide to a chair shape and hold', { hip: [0, 50, 0], ...both({ onThigh: 0.55, bend: [-1, 0, 0.4] }, foot(42, 10)) }),
    ],
  },
  'sit-to-stand': {
    camera: { turn: 20, tilt: 8 },
    work: ['quads', 'glutes'],
    arrows: [{ joint: 'neck', on: [0], shift: [16, -14] }],
    key: 0,
    props: () => seat,
    poses: [
      pose('Edge of the seat, lean forward', { hip: [6, 54, 0], pelvis: { pitch: 34 }, head: { pitch: 10 }, ...both({ ...reachFwd, upper: dir(72, 2) }, foot(32, 13)) }),
      pose('Stand without using the hands', { hip: [32, 91, 0], ...both({ upper: dir(6, 7), fore: dir(16, 3) }, foot(32, 13)) }),
    ],
  },
  'donkey-kick': {
    camera: { turn: 8, tilt: 9 },
    work: ['glutes:R'],
    arrows: [{ joint: 'kneeR', on: [0], shift: [-12, -6] }],
    poses: [
      pose('Hands and knees, back flat', allFours),
      pose('Press one heel to the ceiling', { ...allFours, legL: kneelingLeg, legR: { thigh: dir(-88), shin: [0.1, 1, 0], toes: [-1, 0.2, 0] } }),
    ],
  },
  clamshell: {
    camera: { turn: -20, tilt: 24 },
    work: ['outer-hips:L'],
    rest: 0.8,
    arrows: [{ joint: 'kneeL', on: [0], shift: [6, -8] }],
    poses: [
      pose('On your side, knees bent', shut),
      pose('Open the top knee, feet touching', { ...shut, legL: { to: ankle, bend: [0.1, 1, 0.55], toes: [0.6, 0, 0.8] } }),
    ],
  },
  'side-leg-raise': {
    camera: { turn: 0, tilt: 16 },
    work: ['outer-hips:L'],
    arrows: [{ joint: 'ankleL', on: [0], shift: [10, -4] }],
    poses: [
      pose('On your side, one long line', { ...side, ...sideArms, legR: under, legL: { ...under, thigh: [1, -0.16, 0], shin: [1, -0.1, 0] } }),
      pose('Lift the top leg, toes forward', { ...side, ...sideArms, legR: under, legL: { thigh: [0.82, 0.55, -0.05], shin: [0.82, 0.55, -0.05], toes: [0.2, -0.1, 1] } }),
    ],
  },
}

