import { ankleAt, both, straightOver, bothArms, dir, mirror, type ArmSpec, type PoseSpec } from '../skeleton'
import { ballOf, gripOf } from '../render'
import type { Illustration } from '../types'
import { along, lerp, perp, unit, type V } from '../vec'
import { foot, pose, supine, wall } from './common'

const palmsOn = (x: number, y: number): ArmSpec => ({ to: [x - 4, y, 15], bend: [-0.2, -1, 0.4], hand: [0.1, 1, 0] })

const switchTo: PoseSpec = {
  hip: [0, 10, 0],
  pelvis: { pitch: -20, twist: 18 },
  chest: { pitch: -24, twist: 4 },
  head: { pitch: -5, twist: 10 },
  ...bothArms({ to: [-26, 4, 22], bend: [-1, 0, 0.6], hand: [-0.9, 0, 0.4] }),
  legR: { thigh: [0.55, -0.08, 0.83], shin: [0.82, -0.04, -0.57], toes: [0.55, 0.1, 0.8] },
  legL: { thigh: [0.92, -0.08, 0.34], shin: [0.15, -0.04, -0.98], toes: [0.98, 0.1, 0.15] },
}

const handsOnHips = (y: number, x = 0): ArmSpec => ({ to: [x - 2, y + 17, 17], bend: [-0.7, 0, 1], hand: [0.5, -0.7, -0.5] })

/** One ankle rests on the other thigh, and both follow that thigh as it is drawn in. */
function figureFour(thigh: V, held: boolean): PoseSpec {
  const t = unit(thigh)
  const root: V = [0, 10, -8.5]
  const knee = along(root, t, 42)
  const front = perp([-1, 0, 0], t)
  const cross = along(lerp(root, knee, 0.78), front, 11)
  const behind = along(lerp(root, knee, 0.55), front, -8)
  return {
    ...supine,
    chest: { pitch: held ? -72 : -90 },
    head: { pitch: held ? -62 : -90 },
    legL: held ? { thigh: t, shin: [0.95, 0.12, 0], toes: [0, 1, 0] } : foot(37, -8.5, { bend: [0, 1, 0] }),
    legR: { to: [cross[0], cross[1], -9], bend: [0.5, 0.2, 1], toes: t },
    armR: held
      ? { to: [behind[0], behind[1], -1], bend: [0, -0.3, 1], hand: [0.3, 0.3, -1] }
      : { upper: [1, -0.12, 0.25], fore: [1, -0.05, 0.1] },
    armL: held
      ? { to: [behind[0], behind[1], -17], bend: [0, -0.3, -1], hand: [0.3, 0.3, 1] }
      : { upper: [1, -0.12, -0.25], fore: [1, -0.05, -0.1] },
  }
}

const strapLeg = (thigh: V, shin: V, wrist: V): PoseSpec => ({
  ...supine,
  legL: foot(38, -10, { bend: [0, 1, 0] }),
  legR: { thigh, shin, toes: [-1, 0.25, 0] },
  armR: { to: [wrist[0], wrist[1], 8], bend: [0.2, -0.6, 1], hand: [0.5, 1, -0.2], fist: true },
  armL: { to: [wrist[0], wrist[1], -4], bend: [0.2, -0.6, -1], hand: [0.5, 1, 0.2], fist: true },
})

const calfUp = foot(0, 5, { heelUp: 38 })
const calfAnkle = ankleAt(calfUp)
const freeLeg = { thigh: dir(8), shin: dir(-62), toes: dir(10) }

const toesTo = (label: string, toes: V) =>
  pose(label, {
    hip: [0, 54, 0],
    pelvis: { pitch: -4 },
    head: { pitch: 12 },
    ...bothArms({ to: [4, 63, 24], bend: [-1, 0, 0.4], hand: [0.9, -0.4, 0] }),
    legL: foot(40, -10, { bend: [1, 0.3, 0] }),
    legR: { thigh: [1, 0.12, 0.05], shin: [0.72, -0.7, 0.03], toes },
  })

const lean = (toesUp: number): PoseSpec => ({
  hip: [0, straightOver(0, foot(30, 9, { toesUp })), 0],
  ...both({ upper: dir(-6, 10), fore: dir(4, 8) }, foot(30, 9, { toesUp, bend: [1, 0.3, 0] })),
})

export const anklesHipsPoses: Record<string, Illustration> = {
  'knee-to-wall': {
    camera: { turn: 0, tilt: 6 },
    work: ['ankles:R', 'soleus:R'],
    move: 1.2,
    rest: 0.7,
    arrows: [{ joint: 'kneeR', on: [0], shift: [0, -3] }],
    props: () => [{ ...wall(37), fit: false }],
    poses: [
      pose('Front toes a few inches from the wall', {
        hip: [-13, 84, 0],
        pelvis: { pitch: 6 },
        ...bothArms(palmsOn(36, 122)),
        legR: foot(9, 9),
        legL: foot(-44, -9, { heelUp: 26 }),
      }),
      pose('Knee toward the wall, heel down', {
        hip: [7, 81.5, 0],
        pelvis: { pitch: 2 },
        ...bothArms(palmsOn(36, 122)),
        legR: foot(9, 9),
        legL: foot(-44, -9, { heelUp: 48 }),
      }),
    ],
  },
  'hip-switch-90-90': {
    camera: { turn: 62, tilt: 26 },
    work: ['outer-hips', 'glutes'],
    move: 1.4,
    rest: 0.7,
    order: [0, 1, 0, 2],
    key: 1,
    arrows: [
      { joint: 'kneeR', on: [0] },
      { joint: 'kneeL', on: [0] },
    ],
    poses: [
      pose('Feet wide, hands behind', {
        hip: [0, 10, 0],
        pelvis: { pitch: -20 },
        chest: { pitch: -24 },
        head: { pitch: -5 },
        ...both(
          { to: [-26, 4, 22], bend: [-1, 0, 0.6], hand: [-0.9, 0, 0.4] },
          foot(47, 27, { toes: [1, 0, 0.25], bend: [0.1, 1, 0.1] }),
        ),
      }),
      pose('Both knees to the right', switchTo),
      pose('Through center, then to the left', mirror(switchTo)),
    ],
  },
  'half-kneeling-hip-flexor': {
    camera: { turn: 0, tilt: 8 },
    work: ['hip-flexors:R', 'quads:R'],
    move: 1.4,
    rest: 1.4,
    arrows: [{ joint: 'hip', on: [1], shift: [22, -26] }],
    props: () => [{ kind: 'box', at: [-3, 1.5, 8.5], size: [30, 3, 22], tone: 'light' }],
    poses: [0, 1, 2].map((i) => {
      const hip: V = [[0, 50.6, 0], [0, 50.6, 0], [15, 47.6, 0]][i] as unknown as V
      const knee: V = [-2, 8.6, 8.5]
      return pose(['One knee on a pad', 'Tuck the pelvis under', 'Shift forward and hold'][i], {
        hip,
        pelvis: { pitch: [10, -7, -7][i] },
        chest: { pitch: [2, 1, 1][i] },
        ...bothArms(handsOnHips(hip[1], hip[0])),
        legR: { thigh: [knee[0] - hip[0], knee[1] - hip[1], 0], shin: [-1, -0.09, 0], toes: [-1, -0.35, 0] },
        legL: foot(43, -10, { bend: [1, 0.6, 0] }),
      })
    }),
  },
  'bent-knee-calf-stretch': {
    camera: { turn: 0, tilt: 6 },
    work: ['soleus:R'],
    move: 1.4,
    rest: 1.8,
    arrows: [{ joint: 'hip', on: [0], shift: [-24, 6] }],
    props: () => [wall(50)],
    poses: [
      pose('Hands on the wall, one foot back', {
        hip: [-7, 89.5, 0],
        pelvis: { pitch: 8 },
        ...bothArms(palmsOn(49, 124)),
        legR: foot(-22, 9),
        legL: foot(12, -9),
      }),
      pose('Bend both knees, back heel down', {
        hip: [-8, 82.5, 0],
        pelvis: { pitch: 12 },
        ...bothArms(palmsOn(49, 120)),
        legR: foot(-22, 9),
        legL: foot(12, -9),
      }),
    ],
  },
  'straight-knee-calf-stretch': {
    camera: { turn: 0, tilt: 6 },
    work: ['calves:R'],
    move: 1.4,
    rest: 1.8,
    arrows: [
      { joint: 'heelR', on: [0], shift: [-14, -4] },
      { joint: 'neck', on: [0], shift: [-26, -6] },
    ],
    props: () => [wall(62)],
    poses: [
      pose('One leg back and straight', {
        hip: [-2, 88, 0],
        pelvis: { pitch: 12 },
        ...bothArms(palmsOn(61, 124)),
        legR: foot(-40, 9, { heelUp: 24 }),
        legL: foot(14, -9),
      }),
      pose('Heel down, lean forward', {
        hip: [3, straightOver(3, foot(-40, 9)), 0],
        pelvis: { pitch: 21 },
        ...bothArms(palmsOn(61, 122)),
        legR: foot(-40, 9),
        legL: foot(14, -9),
      }),
    ],
  },
  'single-leg-calf-raise': {
    camera: { turn: 0, tilt: 6 },
    work: ['calves:R', 'soleus:R'],
    move: 1.2,
    rest: 0.8,
    arrows: [{ joint: 'heelR', on: [0], shift: [-14, 0] }],
    props: () => [wall(42)],
    poses: [
      pose('One foot, fingertips on the wall', {
        hip: [1, 91.5, 0],
        ...bothArms({ to: [30, 124, 15], bend: [0, -1, 0.3], hand: [0.75, 0.6, 0] }),
        legR: foot(0, 5),
        legL: freeLeg,
      }),
      pose('Rise over the big toe', {
        hip: [calfAnkle[0] + 1, calfAnkle[1] + 83.6, 0],
        ...bothArms({ to: [30, 126, 15], bend: [0, -1, 0.3], hand: [0.75, 0.6, 0] }),
        legR: calfUp,
        legL: freeLeg,
      }),
    ],
  },
  'ankle-circles': {
    camera: { turn: 28, tilt: 8 },
    work: ['ankles:R'],
    move: 0.7,
    rest: 0,
    order: [0, 1, 2, 3],
    key: 0,
    focus: ['kneeR', 'toeR', 'ankleR', 'kneeL', 'toeL', 'heelL'],
    arrows: [{ joint: 'toeR', shift: [9, 0] }],
    props: () => [
      { kind: 'box', at: [4, 42.5, 0], size: [40, 4, 42], tone: 'light' },
      ...[-1, 1].flatMap((z) =>
        [-13, 21].map((x) => ({ kind: 'rod', from: [x, 2, z * 17], to: [x, 41, z * 17], r: 1.8, tone: 'light' }) as const),
      ),
    ],
    poses: [
      toesTo('Toes up', [0.4, 0.92, 0.02]),
      toesTo('Toes out', [0.72, 0.5, 0.55]),
      toesTo('Toes down', [0.98, 0.1, 0.02]),
      toesTo('Toes in, then reverse', [0.72, 0.5, -0.5]),
    ],
  },
  'supported-squat-hold': {
    camera: { turn: 14, tilt: 8 },
    work: ['outer-hips', 'quads'],
    move: 1.5,
    rest: 1.8,
    arrows: [{ joint: 'hip', on: [0], shift: [-22, 0] }],
    props: () => [{ kind: 'rod', from: [47, 0, 0], to: [47, 170, 0], r: 3.4, tone: 'light' }],
    poses: [
      pose('Hold a sturdy post', {
        hip: [-6, 89, 0],
        pelvis: { pitch: 8 },
        ...both(
          { to: [40, 108, 4], bend: [-0.2, -1, 0.5], hand: [1, 0, -0.2], fist: true },
          foot(0, 20, { toes: [1, 0, 0.35], bend: [1, 0, 0.4] }),
        ),
      }),
      pose('Squat low, heels down', {
        hip: [-19, 30, 0],
        pelvis: { pitch: 22 },
        head: { pitch: 4 },
        ...both(
          { to: [40, 82, 4], bend: [-0.2, -1, 0.5], hand: [1, 0, -0.2], fist: true },
          foot(0, 20, { toes: [1, 0, 0.35], bend: [1, 0.2, 0.45] }),
        ),
      }),
    ],
  },
  'figure-four': {
    camera: { turn: 50, tilt: 26 },
    work: ['outer-hips:R', 'glutes:R'],
    move: 1.4,
    rest: 1.4,
    arrows: [{ joint: 'kneeL', on: [1], shift: [-4, -14] }],
    poses: [
      pose('Ankle crossed over the other thigh', figureFour([0.43, 0.9, 0], false)),
      pose('Hold behind the lower thigh', figureFour([-0.36, 0.93, 0], true)),
      pose('Draw it toward the chest', figureFour([-0.68, 0.73, 0], true)),
    ],
  },
  'hamstring-stretch': {
    camera: { turn: 0, tilt: 9 },
    work: ['hamstrings:R'],
    move: 1.6,
    rest: 1.6,
    arrows: [{ joint: 'ankleR', on: [0], shift: [14, -4] }],
    props: (s) => {
      const loop = along(ballOf(s.legR), s.legR.sole, 3)
      return [
        { kind: 'line', points: [gripOf(s.armL), loop], width: 2.4, bias: -20 },
        { kind: 'line', points: [gripOf(s.armR), loop], width: 2.4, bias: 20 },
      ]
    },
    poses: [
      pose('Strap around one foot', strapLeg([-0.1, 1, 0], [0.8, 0.6, 0], [-18, 42, 0])),
      pose('Straighten until mild tension', strapLeg([0.02, 1, 0], [0.16, 1, 0], [-20, 45, 0])),
    ],
  },
  'tibialis-raise': {
    camera: { turn: 0, tilt: 6 },
    work: ['shins'],
    move: 0.9,
    rest: 0.8,
    arrows: [{ joint: 'toeR', on: [0], shift: [9, 0] }],
    props: () => [wall(-11, true)],
    poses: [pose('Back on the wall, legs straight', lean(0)), pose('Lift the toes, heels down', lean(30))],
  },
}

