import type { PoseSpec, Solved } from './skeleton'
import type { V } from './vec'

export type Region =
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'hip-flexors'
  | 'outer-hips'
  | 'calves'
  | 'soleus'
  | 'shins'
  | 'ankles'
  | 'core'
  | 'obliques'
  | 'lower-back'
  | 'upper-back'
  | 'lats'
  | 'spine'
  | 'chest'
  | 'shoulders'
  | 'rear-delts'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'neck'

/** One region, or only one side of it. */
export type Work = Region | `${Region}:L` | `${Region}:R`

interface PropBase {
  /** Moves it in front of (positive) or behind (negative) where its depth would put it. */
  bias?: number
  /** Counts toward the size of the picture. Tall walls and posts leave this off. */
  fit?: boolean
  tone?: 'prop' | 'light' | 'wall'
}
export type Prop = PropBase &
  (
    | { kind: 'box'; at: V; size: V; pitch?: number }
    | { kind: 'rod'; from: V; to: V; r: number }
    | { kind: 'line'; points: V[]; width?: number }
    | { kind: 'ball'; at: V; r: number }
  )

export interface Pose extends PoseSpec {
  label: string
  /** Set when no part of the body should touch the floor. */
  airborne?: boolean
}

export type JointName = 'face' | 'wristL' | 'wristR' | 'elbowL' | 'elbowR' | 'kneeL' | 'kneeR' | 'ankleL' | 'ankleR' | 'toeL' | 'toeR' | 'heelL' | 'heelR' | 'hip' | 'head' | 'neck' | 'mid'

export interface ArrowSpec {
  /** Traces the path this joint takes to the next pose, so an arrow cannot disagree with the motion. */
  joint: JointName
  /** Pose it is drawn on. Defaults to every pose that leads to another. */
  on?: number[]
  /** Screen shift that keeps it clear of the body. */
  shift?: readonly [number, number]
}

export interface Illustration {
  /** Turn 0 looks from the figure's right side, 90 from the front. Tilt looks down from above. */
  camera: { turn: number; tilt?: number }
  poses: Pose[]
  work: Work[]
  arrows?: ArrowSpec[]
  /** Props can hang off joints, so they move with the body. */
  props?: (s: Solved, pose: number) => Prop[]
  /** Order the animation visits the poses in. Defaults to there and back. */
  order?: number[]
  /** Seconds to move between poses and to rest on each. */
  move?: number
  rest?: number
  /** Pose used for the small picture. Defaults to the last. */
  key?: number
  /** Zoom in on these joints when the action is small. */
  focus?: JointName[]
  /** Held up by a bench or a bar, so nothing has to touch the floor. */
  supported?: boolean
  /** Leave the floor out when the body hangs or lies on a bench. */
  floor?: boolean
}
