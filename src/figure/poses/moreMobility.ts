import { ankleAt, both, bothArms, bothLegs, dir, mirror, straightOver, type ArmSpec, type LegSpec, type PoseSpec } from '../skeleton'
import type { Illustration } from '../types'
import type { V } from '../vec'
import { allFours, foot, handOnFloor, hanging, kneelingLeg, pose, supine, wall } from './common'
import { bench, X, Y } from './gear'

const flatArms: ArmSpec = { upper: [1, -0.12, 0.2], fore: [1, -0.05, 0.05] }
const longLeg: LegSpec = { thigh: [1, -0.03, 0.02], shin: [1, -0.02, 0], toes: [0.1, 1, 0] }
const hipWidth = foot(0, 11)
const wideFoot = foot(0, 44, { toes: [1, 0, 0.12] })
const far: ArmSpec = { to: [56, 4, 17], bend: [-1, 0, 0.3], hand: X }

const lungeLegs = { legR: foot(0, 9), legL: foot(-114, -9, { heelUp: 62, bend: [0, -1, 0] }) }
const lunge: PoseSpec = {
  hip: [-30, 41, 0],
  pelvis: { pitch: 80 },
  head: { pitch: 62 },
  ...both({ to: [22, 5, 16], bend: [-1, 0, 0.3], hand: X }, hipWidth),
  armR: { to: [20, 5, -2], bend: [-0.4, 0, 1], hand: X },
  ...lungeLegs,
}

const bendOver: PoseSpec = {
  hip: [0, 91, 3],
  chest: { side: -26 },
  head: { side: -34 },
  ...bothLegs(foot(0, 13)),
  armR: { upper: [0.05, 1, -0.28], fore: [0, 0.75, -0.7] },
  armL: { onThigh: 0.35, bend: [-0.4, 0, -1] },
}
const twistLying: PoseSpec = {
  hip: [0, 15.5, 0],
  pelvis: { pitch: -90, twist: 62 },
  chest: { pitch: -90, twist: 8 },
  head: { pitch: -90, twist: -40 },
  ...bothArms({ upper: [0.05, -0.1, 1], fore: [0, -0.05, 1] }),
  legR: { thigh: [0.4, -0.01, 0.9], shin: [0.85, -0.02, -0.5], toes: [0.6, 0, 0.8] },
  legL: { thigh: [0.4, -0.14, 0.88], shin: [0.85, -0.12, -0.5], toes: [0.6, 0, 0.8] },
}
const circle = (label: string, v: V) => pose(label, { hip: [0, 91, 0], ...both({ upper: v, fore: v }, foot(0, 12)) })
const tilt: PoseSpec = { hip: [0, 91, 0], head: { side: 34 }, ...both(hanging, foot(0, 12)) }
const downDog = foot(-49, 8.5, { heelUp: 14 })
const rockLeg = foot(2, 76, { toes: [1, 0, 0.1] })

export const moreMobilityPoses: Record<string, Illustration> = {
  'childs-pose': {
    camera: { turn: 0, tilt: 9 },
    work: ['lower-back', 'lats'],
    move: 1.8,
    rest: 1.8,
    arrows: [{ joint: 'hip', on: [0], shift: [-6, -16] }],
    poses: [
      pose('Hands and knees', { ...allFours, ...both(far, kneelingLeg) }),
      pose('Sit back, arms long', {
        hip: [-38, 23.4, 0],
        pelvis: { pitch: 92 },
        chest: { pitch: 104 },
        head: { pitch: 94 },
        ...both({ ...far, bend: [0, 0.6, 1] }, { thigh: [38, -17.8, 0], shin: dir(-90.5), toes: [-1, -0.2, 0] }),
      }),
    ],
  },
  cobra: {
    camera: { turn: 0, tilt: 9 },
    work: ['spine', 'core'],
    move: 1.6,
    rest: 1.2,
    arrows: [{ joint: 'head', on: [0], shift: [14, -8] }],
    poses: [0, 1].map((i) =>
      pose(['Face down, hands by the chest', 'Peel the chest up, hips down'][i], {
        hip: [0, 10, 0],
        pelvis: { pitch: [90, 78][i] },
        chest: { pitch: [90, 40][i] },
        head: { pitch: [88, 16][i] },
        ...both({ to: [38, 4, 24], bend: [-1, 0.5, 0.3], hand: X }, { thigh: [-1, -0.04, 0.04], shin: [-1, -0.04, 0.02], toes: [-1, -0.25, 0] }),
      }),
    ),
  },
  'down-dog': {
    camera: { turn: 0, tilt: 8 },
    work: ['hamstrings', 'calves', 'lats'],
    move: 1.6,
    rest: 1.4,
    arrows: [{ joint: 'hip', on: [0], shift: [-22, -10] }],
    poses: [
      pose('Hands and knees, toes tucked', { ...allFours, hip: [8, 47.6, 0], ...both({ ...far, to: [59, 4, 17] }, { ...kneelingLeg, shin: [-0.96, 0.27, 0], toes: [-0.3, -1, 0] }) }),
      pose('Hips up and back', {
        hip: [-6, straightOver(-6, downDog), 0],
        pelvis: { pitch: 139 },
        head: { pitch: 146 },
        ...both({ to: [61, 4, 17], bend: [-1, 0, 0.5], hand: X }, downDog),
      }),
    ],
  },
  'seated-forward-fold': {
    camera: { turn: 0, tilt: 9 },
    work: ['hamstrings', 'lower-back'],
    move: 1.7,
    rest: 1.6,
    arrows: [{ joint: 'head', on: [0], shift: [14, -4] }],
    poses: [
      pose('Sit tall, legs long', { hip: [0, 10, 0], pelvis: { pitch: 4 }, ...both({ onThigh: 0.75, bend: [-1, -0.3, 0.4] }, longLeg) }),
      pose('Fold from the hips', { hip: [0, 10, 0], pelvis: { pitch: 34 }, chest: { pitch: 66 }, head: { pitch: 74 }, ...both({ to: [72, 20, 11], bend: [-0.3, -0.4, 1], hand: [1, -0.1, 0] }, longLeg) }),
    ],
  },
  'butterfly-stretch': {
    camera: { turn: 66, tilt: 20 },
    work: ['hip-flexors', 'outer-hips'],
    move: 1.5,
    rest: 1.6,
    arrows: [{ joint: 'head', on: [0], shift: [-18, 6] }],
    poses: [9, 32].map((pitch, i) =>
      pose(['Soles together, sit tall', 'Lean forward with a long back'][i], {
        hip: [0, 10, 0],
        pelvis: { pitch },
        head: { pitch: pitch * 0.8 },
        ...both({ to: [34, 17, 8], bend: [-0.4, 0, 1], hand: [0.8, -0.4, -0.4], fist: true }, { thigh: [0.66, -0.06, 0.75], shin: [0.42, -0.02, -0.9], toes: [0.95, 0.1, 0.2] }),
      }),
    ),
  },
  'lunge-rotation': {
    camera: { turn: -24, tilt: 10 },
    work: ['hip-flexors:L', 'upper-back'],
    move: 1.6,
    rest: 1,
    arrows: [{ joint: 'wristL', on: [0], shift: [4, -4] }],
    poses: [
      pose('Long lunge, hands inside the foot', lunge),
      pose('Reach one arm to the ceiling', {
        ...lunge,
        chest: { pitch: 80, twist: -58 },
        head: { pitch: 62, twist: -70 },
        armR: { to: [20, 5, -2], bend: [-0.4, 0, 1], hand: X },
        armL: { upper: [0.02, 1, -0.3], fore: [0, 1, -0.2] },
      }),
    ],
  },
  'standing-side-bend': {
    camera: { turn: 90, tilt: 6 },
    work: ['obliques', 'lats'],
    move: 1.6,
    rest: 1.1,
    order: [0, 1, 0, 2],
    key: 1,
    arrows: [{ joint: 'wristR', on: [0], shift: [-8, 0] }],
    poses: [
      pose('Stand tall', { hip: [0, 91, 0], ...both(hanging, foot(0, 13)) }),
      pose('Reach up and over', bendOver),
      pose('Other side', mirror(bendOver)),
    ],
  },
  'standing-quad-stretch': {
    camera: { turn: 0, tilt: 6 },
    work: ['quads:R', 'hip-flexors:R'],
    move: 1.4,
    rest: 1.7,
    arrows: [{ joint: 'ankleR', on: [0], shift: [-10, 0] }],
    props: () => [wall(42)],
    poses: [
      pose('One hand on the wall', { hip: [0, 91, 0], ...bothArms(hanging), armL: { to: [36, 126, -15], bend: [0, -1, -0.3], hand: [0.2, 1, 0] }, ...bothLegs(foot(0, 6)) }),
      pose('Heel to seat, knees together', {
        hip: [0, 91, 0],
        pelvis: { pitch: -3 },
        armL: { to: [36, 126, -15], bend: [0, -1, -0.3], hand: [0.2, 1, 0] },
        armR: { to: [-18, 92, 13], bend: [-1, 0, 0.4], hand: [-0.3, -1, 0], fist: true },
        legL: foot(0, -6),
        legR: { thigh: dir(-4), shin: [-0.42, 0.9, 0], toes: [-0.95, 0.1, 0] },
      }),
    ],
  },
  'knees-to-chest': {
    camera: { turn: 0, tilt: 9 },
    work: ['lower-back', 'glutes'],
    move: 1.4,
    rest: 1.7,
    arrows: [{ joint: 'kneeR', on: [0], shift: [-4, -14] }],
    poses: [
      pose('On your back, knees bent', { ...supine, ...both(flatArms, foot(38, 11, { bend: Y })) }),
      pose('Hug the knees in', { ...supine, ...both({ to: [-14, 47, 11], bend: [0, 0.1, 1], hand: [0.1, 0.4, -1] }, { thigh: [-0.6, 0.8, 0], shin: [0.92, -0.05, 0], toes: [0.5, 0.9, 0] }) }),
    ],
  },
  'lying-twist': {
    camera: { turn: 0, tilt: 58 },
    work: ['lower-back', 'obliques'],
    move: 1.8,
    rest: 1.3,
    order: [0, 1, 0, 2],
    key: 1,
    arrows: [{ joint: 'kneeL', on: [0], shift: [0, -4] }],
    poses: [
      pose('Knees up, arms wide', { ...supine, ...both({ upper: [0.05, -0.1, 1], fore: [0, -0.05, 1] }, { thigh: [0.1, 1, 0], shin: [1, -0.1, 0], toes: [0.3, 1, 0] }) }),
      pose('Let both knees drop to one side', twistLying),
      pose('Then the other', mirror(twistLying)),
    ],
  },
  'doorway-chest-stretch': {
    camera: { turn: 60, tilt: 8 },
    work: ['chest', 'shoulders:R'],
    move: 1.5,
    rest: 1.7,
    arrows: [{ joint: 'hip', on: [0], shift: [40, 0] }],
    props: () => [{ kind: 'box', at: [-12, 95, 56], size: [8, 190, 26], tone: 'wall', bias: -20 }],
    poses: [
      pose('Forearm on the door frame', { hip: [0, 91, 0], ...bothArms(hanging), armR: { to: [-5, 162, 47], bend: [0, -1, 0.6], hand: Y }, legR: foot(-6, 9), legL: foot(6, -9) }),
      pose('Step through and turn away', {
        hip: [11, 89, 0],
        chest: { pitch: 0, twist: -24 },
        head: { twist: -30 },
        ...bothArms(hanging),
        armR: { to: [-5, 158, 47], bend: [-0.2, -1, 0.6], hand: Y },
        legR: foot(-6, 9),
        legL: foot(32, -9),
      }),
    ],
  },
  'wide-leg-fold': {
    camera: { turn: 44, tilt: 9 },
    work: ['hamstrings', 'hip-flexors'],
    move: 1.7,
    rest: 1.5,
    arrows: [{ joint: 'head', on: [0], shift: [18, 0] }],
    poses: [
      pose('Feet wide, hands on hips', { hip: [0, 83, 0], ...both({ to: [0, 100, 17], bend: [-0.7, 0, 1], hand: [0.5, -0.7, -0.5] }, wideFoot) }),
      pose('Fold, hands to the floor', { hip: [-14, 81, 0], pelvis: { pitch: 92 }, chest: { pitch: 146 }, head: { pitch: 156 }, ...both({ to: [23, 6, 13], bend: [-0.6, 0, 1], hand: X }, wideFoot) }),
    ],
  },
  'roll-down': {
    camera: { turn: 0, tilt: 6 },
    work: ['spine', 'hamstrings'],
    move: 1.8,
    rest: 0.8,
    order: [0, 1, 2, 1],
    arrows: [{ joint: 'head', on: [0, 1], shift: [16, 0] }],
    poses: [
      pose('Stand tall', { hip: [0, 91, 0], ...both(hanging, hipWidth) }),
      pose('Chin down, roll one bone at a time', { hip: [-4, 90.5, 0], pelvis: { pitch: 18 }, chest: { pitch: 62 }, head: { pitch: 100 }, ...both({ upper: dir(6), fore: dir(4) }, hipWidth) }),
      pose('Hang loose, knees soft', { hip: [-13, 85, 0], pelvis: { pitch: 76 }, chest: { pitch: 140 }, head: { pitch: 160 }, ...both({ upper: dir(-2), fore: dir(4) }, hipWidth) }),
    ],
  },
  'cross-body-stretch': {
    camera: { turn: 82, tilt: 8 },
    work: ['rear-delts:R'],
    move: 1.4,
    rest: 1.7,
    arrows: [{ joint: 'wristR', on: [0], shift: [0, -10] }],
    poses: [
      pose('One arm straight ahead', { hip: [0, 91, 0], ...bothLegs(foot(0, 11)), ...bothArms(hanging), armR: { upper: [1, 0, 0], fore: [1, 0, -0.1] } }),
      pose('Hug it across the chest', {
        hip: [0, 91, 0],
        ...bothLegs(foot(0, 11)),
        armR: { upper: [0.72, -0.05, -0.7], fore: [0.12, 0, -1] },
        armL: { to: [25, 134, -8], bend: [0.5, -1, -0.8], hand: [0, 1, 0.4] },
      }),
    ],
  },
  'triceps-stretch': {
    camera: { turn: -80, tilt: 6 },
    work: ['triceps:R', 'lats:R'],
    move: 1.4,
    rest: 1.7,
    arrows: [{ joint: 'wristL', on: [0], shift: [16, 0] }],
    poses: [
      pose('Reach one arm up', { hip: [0, 91, 0], ...bothLegs(foot(0, 11)), ...bothArms(hanging), armR: { upper: [0, 1, 0.05], fore: [0, 1, 0] } }),
      pose('Bend it, guide the elbow in', {
        hip: [0, 91, 0],
        ...bothLegs(foot(0, 11)),
        armR: { upper: [-0.12, 1, -0.08], fore: [-0.5, -0.85, -0.35] },
        armL: { to: [-3, 175, 5], bend: [0, 0.3, -1], hand: [0, 0.1, 1] },
      }),
    ],
  },
  'arm-circles': {
    camera: { turn: 48, tilt: 7 },
    work: ['shoulders'],
    move: 0.8,
    rest: 0,
    order: [0, 1, 2, 3],
    key: 1,
    arrows: [{ joint: 'wristR', shift: [-4, 0] }],
    poses: [
      circle('Arms forward', [1, 0, 0.25]),
      circle('Up by the ears', [0.1, 1, 0.25]),
      circle('Open behind you', [-0.45, 0.1, 1]),
      circle('Down past the hips', [-0.05, -1, 0.3]),
    ],
  },
  'adductor-rock': {
    camera: { turn: 58, tilt: 16 },
    work: ['hip-flexors:R', 'outer-hips:R'],
    move: 1.4,
    rest: 0.8,
    arrows: [{ joint: 'hip', on: [0], shift: [0, -20] }],
    poses: [
      pose('One knee down, one leg out to the side', { ...allFours, legR: { ...rockLeg, bend: Y } }),
      pose('Rock the hips back', { ...allFours, hip: [-31, 34, 0], pelvis: { pitch: 84 }, ...bothArms(handOnFloor), legL: { thigh: [31, -28.4, 0], shin: dir(-92), toes: [-1, -0.35, 0] }, legR: { ...rockLeg, bend: Y } }),
    ],
  },
  'neck-side-stretch': {
    camera: { turn: 90, tilt: 5 },
    work: ['neck'],
    move: 1.5,
    rest: 1.4,
    order: [0, 1, 0, 2],
    key: 1,
    focus: ['head', 'elbowL', 'elbowR', 'mid'],
    arrows: [{ joint: 'head', on: [0], shift: [-10, -16] }],
    poses: [
      pose('Shoulders heavy', { ...tilt, head: {} }),
      pose('Ear toward one shoulder', tilt),
      pose('Then the other', mirror(tilt)),
    ],
  },
}

const calfUp = foot(0, 9, { heelUp: 36 })
const upAnkle = ankleAt(calfUp)
const walkOn = (r: LegSpec, l: LegSpec, y: number): PoseSpec => ({
  hip: [0, y, 0],
  armR: { upper: dir(-20, 7), fore: dir(4, 3) },
  armL: { upper: dir(18, -7), fore: dir(34, -3) },
  legR: r,
  legL: l,
})
const heels = walkOn(foot(14, 8, { toesUp: 22 }), foot(-10, -8, { toesUp: 22, bend: [1, 0.2, 0] }), 91)
const toes = walkOn(foot(12, 8, { heelUp: 34 }), foot(-18, -8, { heelUp: 40 }), 94)
const seatedFoot = (heelUp: number) => foot(38, 11, { heelUp, bend: [1, 1, 0] })

export const moreAnklesPoses: Record<string, Illustration> = {
  'calf-raise': {
    camera: { turn: 0, tilt: 6 },
    work: ['calves', 'soleus'],
    arrows: [{ joint: 'heelR', on: [0], shift: [-14, 0] }],
    poses: [
      pose('Feet hip-width, tall', { hip: [1, 91.5, 0], ...both(hanging, foot(0, 9)) }),
      pose('Rise high, pause', { hip: [upAnkle[0] + 1, upAnkle[1] + 83.6, 0], ...both(hanging, calfUp) }),
    ],
  },
  'seated-calf-raise': {
    camera: { turn: 0, tilt: 7 },
    work: ['soleus'],
    supported: true,
    arrows: [{ joint: 'heelR', on: [0], shift: [-14, 0] }],
    props: () => bench(-22, 20, 40, 34),
    poses: [0, 34].map((up, i) =>
      pose(['Sit tall, feet under the knees', 'Press the heels high'][i], { hip: [0, 50, 0], ...both({ onThigh: 0.8, bend: [-1, -0.2, 0.4] }, seatedFoot(up)) }),
    ),
  },
  'heel-walk': {
    camera: { turn: 0, tilt: 6 },
    work: ['shins'],
    move: 0.6,
    rest: 0.1,
    arrows: [{ joint: 'ankleL', on: [0], shift: [0, 10] }],
    poses: [pose('Toes up, walk on the heels', heels), pose('Short steps, toes stay up', mirror(heels))],
  },
  'toe-walk': {
    camera: { turn: 0, tilt: 6 },
    work: ['calves', 'ankles'],
    move: 0.6,
    rest: 0.1,
    arrows: [{ joint: 'ankleL', on: [0], shift: [0, 10] }],
    poses: [pose('Heels high, walk tall', toes), pose('Short steps, ankles steady', mirror(toes))],
  },
  'single-leg-balance': {
    camera: { turn: 40, tilt: 7 },
    work: ['ankles:R', 'outer-hips:R'],
    rest: 1.8,
    arrows: [{ joint: 'kneeL', on: [0], shift: [10, 0] }],
    poses: [
      pose('Stand tall', { hip: [0, 91, 0], ...both(hanging, foot(0, 8)) }),
      pose('Lift one knee and hold', { hip: [0, 91, 3], ...bothArms({ upper: dir(6, 34), fore: dir(10, 30) }), legR: foot(0, 5), legL: { thigh: dir(82), shin: dir(2), toes: X } }),
    ],
  },
}
