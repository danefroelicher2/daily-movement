import { both, dir, type ArmSpec, type LegSpec, type PoseSpec } from '../skeleton'
import type { Pose, Prop } from '../types'
import type { V } from '../vec'

export const pose = (label: string, spec: PoseSpec, extra: Partial<Pose> = {}): Pose => ({ label, ...spec, ...extra })

/** Arms hanging naturally, a touch away from the body. */
export const hanging: ArmSpec = { upper: dir(-4, 8), fore: dir(8, 4) }

export const foot = (x: number, z: number, more: Partial<LegSpec> = {}): LegSpec => ({ floor: [x, z], ...more })

export const standing: PoseSpec = { hip: [0, 91.5, 0], ...both(hanging, foot(0, 9)) }

/** On hands and knees, hands under shoulders and knees under hips. */
export const kneelingLeg: LegSpec = { thigh: dir(0), shin: dir(-92), toes: [-1, -0.35, 0] }
export const handOnFloor: ArmSpec = { to: [49, 4, 17], bend: [-1, 0, 0.2], hand: [1, 0, 0] }
export const allFours: PoseSpec = {
  hip: [0, 47.6, 0],
  pelvis: { pitch: 78.6 },
  head: { pitch: 84 },
  ...both(handOnFloor, kneelingLeg),
}

/** Lying on the back, head to the left of the picture. */
export const supine = { hip: [0, 10, 0] as V, pelvis: { pitch: -90 } }

/** A wall across the figure's path (or behind it) at this x. The body touches the near face. */
export const wall = (x: number, behind = false): Prop => ({
  kind: 'box',
  at: [behind ? x - 2 : x + 2, 90, 0],
  size: [4, 180, 130],
  tone: 'wall',
  bias: -200,
})
