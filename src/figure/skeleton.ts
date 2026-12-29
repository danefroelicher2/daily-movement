import { add, along, cross, dist, dot, dir, len, lerp, mul, perp, rad, slerp, sub, unit, type V } from './vec'

/**
 * The figure lives in centimetres: x is forward, y is up, z is its right-hand side, floor at y = 0.
 * Poses say where the hips are, how the trunk is turned and where hands and feet go.
 * Elbows and knees are worked out from fixed bone lengths, so no pose can stretch a limb.
 */
export const BONES = {
  lumbar: 24,
  thoracic: 26,
  neck: 21,
  hipHalf: 8.5,
  shoulderHalf: 17,
  upperArm: 29,
  forearm: 25,
  hand: 15,
  thigh: 42,
  shin: 42,
  ankleHeight: 8,
}

/** Degrees. Pitch leans forward, side leans right, twist turns right, heading faces the whole body right. */
export interface Turn {
  pitch?: number
  side?: number
  twist?: number
  heading?: number
}

export interface Frame {
  /** Forward out of the belly. */
  f: V
  /** Along the spine toward the head. */
  u: V
  /** The figure's right. */
  r: V
}

export interface ArmSpec {
  /** Wrist position. Use with `bend`, the way the elbow points. */
  to?: V
  bend?: V
  /** Or give the directions of the two bones. */
  upper?: V
  fore?: V
  /** Direction of the hand. Follows the forearm when left out. */
  hand?: V
  fist?: boolean
  /** Or rest the hand on top of the same side's thigh: 0 at the hip, 1 at the knee. */
  onThigh?: number
}

export interface LegSpec {
  /** A foot on the floor: ankle at [x, z]. */
  floor?: readonly [number, number]
  /** Degrees the heel is lifted, turning on the ball of the foot. */
  heelUp?: number
  /** Degrees the toes are lifted, turning on the heel. */
  toesUp?: number
  /** Or an ankle position in space. */
  to?: V
  /** Way the knee points. */
  bend?: V
  /** Or the directions of the two bones. */
  thigh?: V
  shin?: V
  /** Direction of the toes. */
  toes?: V
}

export interface PoseSpec {
  hip: V
  pelvis?: Turn
  chest?: Turn
  head?: Turn
  armL: ArmSpec
  armR: ArmSpec
  legL: LegSpec
  legR: LegSpec
}

export interface Arm {
  shoulder: V
  elbow: V
  wrist: V
  hand: V
  fist: boolean
}

export interface Leg {
  hip: V
  knee: V
  ankle: V
  /** Unit vector the toes point along. */
  toes: V
  /** Unit vector out of the bottom of the foot. */
  sole: V
  /** Unit vector the toe tips point along: stays flat when the heel lifts. */
  tip: V
  /** Way the knee points. */
  front: V
}

export interface Solved {
  hip: V
  mid: V
  neck: V
  head: V
  pelvis: Frame
  chest: Frame
  face: Frame
  armL: Arm
  armR: Arm
  legL: Leg
  legR: Leg
  /** Furthest any hand or foot fell short of its target. Tests keep this near zero. */
  miss: number
}

export function frame({ pitch = 0, side = 0, twist = 0, heading = 0 }: Turn = {}): Frame {
  const turn = (v: V): V => {
    let [x, y, z] = v
    const spin = (a: number, b: number, deg: number): [number, number] => [
      a * Math.cos(rad(deg)) - b * Math.sin(rad(deg)),
      a * Math.sin(rad(deg)) + b * Math.cos(rad(deg)),
    ]
    ;[x, z] = spin(x, z, twist)
    ;[z, y] = spin(z, y, -side)
    ;[x, y] = spin(x, y, -pitch)
    ;[x, z] = spin(x, z, heading)
    return [x, y, z]
  }
  return { f: turn([1, 0, 0]), u: turn([0, 1, 0]), r: turn([0, 0, 1]) }
}

/** Two-bone reach. Returns the middle joint, and how far short the target was. */
function reach(from: V, to: V, a: number, b: number, bend: V): { mid: V; end: V; miss: number } {
  const full = dist(from, to)
  const d = Math.min(full, (a + b) * 0.9995)
  const line = unit(sub(to, from))
  const x = (a * a - b * b + d * d) / (2 * d)
  const h = Math.sqrt(Math.max(0, a * a - x * x))
  const mid = along(along(from, line, x), perp(bend, line), h)
  return { mid, end: along(from, line, d), miss: full - d }
}

function solveArm(spec: ArmSpec, shoulder: V, chest: Frame): { arm: Arm; miss: number } {
  let elbow: V
  let wrist: V
  let miss = 0
  if (spec.to) {
    const r = reach(shoulder, spec.to, BONES.upperArm, BONES.forearm, spec.bend ?? mul(chest.f, -1))
    elbow = r.mid
    wrist = r.end
    miss = r.miss
  } else {
    const upper = unit(spec.upper ?? mul(chest.u, -1))
    elbow = along(shoulder, upper, BONES.upperArm)
    wrist = along(elbow, unit(spec.fore ?? upper), BONES.forearm)
  }
  const hand = unit(spec.hand ?? sub(wrist, elbow))
  return { arm: { shoulder, elbow, wrist, hand, fist: spec.fist ?? false }, miss }
}

/** Ankle and foot direction for a foot on the floor, tipped on its ball or heel. */
function plant(spec: LegSpec): { ankle: V; toes: V; sole: V; tip: V } {
  const [x, z] = spec.floor!
  const t = unit([(spec.toes ?? [1, 0, 0])[0], 0, (spec.toes ?? [1, 0, 0])[2]])
  const up: V = [0, 1, 0]
  const angle = rad(spec.heelUp ?? -(spec.toesUp ?? 0))
  const toes = along(mul(t, Math.cos(angle)), up, -Math.sin(angle))
  const top = along(mul(t, Math.sin(angle)), up, Math.cos(angle))
  const flat: V = [x, BONES.ankleHeight, z]
  const [ahead, below] = spec.toesUp ? [HEEL.ahead, HEEL.below] : [BALL.ahead, BALL.below]
  const pivot = along(along(flat, t, ahead), up, -below)
  return {
    ankle: along(along(pivot, toes, -ahead), top, below),
    toes,
    sole: mul(top, -1),
    tip: spec.heelUp ? t : toes,
  }
}

/** Where the heel and the ball of the foot sit, measured from the ankle. */
export const HEEL = { ahead: -4, below: 3.6, r: 4.4 }
export const BALL = { ahead: 12, below: 5, r: 3 }

function solveLeg(spec: LegSpec, hip: V, pelvis: Frame): { leg: Leg; miss: number } {
  const planted = spec.floor ? plant(spec) : undefined
  const target = planted?.ankle ?? spec.to
  let knee: V
  let ankle: V
  let miss = 0
  if (target) {
    const r = reach(hip, target, BONES.thigh, BONES.shin, spec.bend ?? planted?.toes ?? pelvis.f)
    knee = r.mid
    ankle = r.end
    miss = r.miss
  } else {
    const thigh = unit(spec.thigh ?? mul(pelvis.u, -1))
    knee = along(hip, thigh, BONES.thigh)
    ankle = along(knee, unit(spec.shin ?? thigh), BONES.shin)
  }
  const shin = unit(sub(ankle, knee))
  const toes = planted?.toes ?? unit(spec.toes ?? perp(pelvis.f, shin))
  const sole = planted?.sole ?? (Math.abs(dot(shin, toes)) > 0.97 ? perp(mul(pelvis.f, -1), toes) : perp(shin, toes))
  return {
    leg: { hip, knee, ankle, toes, sole, tip: planted?.tip ?? toes, front: kneeFront(hip, knee, ankle, spec.bend ?? toes) },
    miss,
  }
}

function kneeFront(hip: V, knee: V, ankle: V, fallback: V): V {
  const line = unit(sub(ankle, hip))
  const out = sub(knee, hip)
  const off = along(out, line, -dot(out, line))
  return len(off) > 2 ? unit(off) : perp(fallback, line)
}

function rest(arm: ArmSpec, leg: Leg): ArmSpec {
  if (arm.onThigh === undefined) return arm
  const thigh = unit(sub(leg.knee, leg.hip))
  const top = perp([0, 1, 0], thigh)
  return { ...arm, to: along(lerp(leg.hip, leg.knee, arm.onThigh), top, 10), hand: along(thigh, top, -0.25) }
}

/** Ankle position for a foot on the floor, handy for putting the hips right above it. */
export const ankleAt = (spec: LegSpec): V => plant(spec).ankle

/** Hip height that leaves the leg straight, for hips at x over this foot. */
export function straightOver(x: number, spec: LegSpec): number {
  const [ax, ay] = ankleAt(spec)
  return ay + Math.sqrt((BONES.thigh + BONES.shin - 0.15) ** 2 - (x - ax) ** 2)
}

export function solve(p: PoseSpec): Solved {
  const pelvis = frame(p.pelvis)
  const chest = p.chest ? frame({ ...p.pelvis, ...p.chest }) : pelvis
  const face = p.head ? frame({ ...p.pelvis, ...p.chest, ...p.head }) : chest
  const mid = along(p.hip, pelvis.u, BONES.lumbar)
  const neck = along(mid, chest.u, BONES.thoracic)
  const shoulder = (k: number) => along(neck, chest.r, k * BONES.shoulderHalf)
  const socket = (k: number) => along(p.hip, pelvis.r, k * BONES.hipHalf)
  const legL = solveLeg(p.legL, socket(-1), pelvis)
  const legR = solveLeg(p.legR, socket(1), pelvis)
  const armL = solveArm(rest(p.armL, legL.leg), shoulder(-1), chest)
  const armR = solveArm(rest(p.armR, legR.leg), shoulder(1), chest)
  return {
    hip: p.hip,
    mid,
    neck,
    head: headAt(neck, chest, face),
    pelvis,
    chest,
    face,
    armL: armL.arm,
    armR: armR.arm,
    legL: legL.leg,
    legR: legR.leg,
    miss: Math.max(armL.miss, armR.miss, legL.miss, legR.miss),
  }
}

const headAt = (neck: V, chest: Frame, face: Frame): V => along(along(neck, chest.u, 7), face.u, BONES.neck - 7)

function blendFrame(a: Frame, b: Frame, t: number): Frame {
  // Turning by the shortest path around one axis keeps a lying figure from tumbling.
  const u = slerp(a.u, b.u, t)
  const f = perp(slerp(a.f, b.f, t), u)
  return { u, f, r: cross(f, u) }
}

/** Hands and feet that barely move between two poses are treated as fixed in place. */
const FIXED = 6

function blendLimb(root: V, a: [V, V, V], b: [V, V, V], bones: [number, number], t: number): [V, V] {
  const bendOf = ([p, q, r]: [V, V, V]) => {
    const line = unit(sub(r, p))
    const out = sub(q, p)
    return along(out, line, -dot(out, line))
  }
  if (dist(a[2], b[2]) < FIXED) {
    const { mid, end } = reach(root, lerp(a[2], b[2], t), bones[0], bones[1], lerp(bendOf(a), bendOf(b), t))
    return [mid, end]
  }
  const bone = (i: 0 | 1) => slerp(unit(sub(a[i + 1], a[i])), unit(sub(b[i + 1], b[i])), t)
  const mid = along(root, bone(0), bones[0])
  return [mid, along(mid, bone(1), bones[1])]
}

/** The figure part of the way from one pose to the next, still with true bone lengths. */
export function blend(a: Solved, b: Solved, t: number): Solved {
  if (t <= 0) return a
  if (t >= 1) return b
  const pelvis = blendFrame(a.pelvis, b.pelvis, t)
  const chest = blendFrame(a.chest, b.chest, t)
  const face = blendFrame(a.face, b.face, t)
  const hip = lerp(a.hip, b.hip, t)
  const mid = along(hip, pelvis.u, BONES.lumbar)
  const neck = along(mid, chest.u, BONES.thoracic)
  const arm = (x: Arm, y: Arm, k: number): Arm => {
    const shoulder = along(neck, chest.r, k * BONES.shoulderHalf)
    const [elbow, wrist] = blendLimb(
      shoulder,
      [x.shoulder, x.elbow, x.wrist],
      [y.shoulder, y.elbow, y.wrist],
      [BONES.upperArm, BONES.forearm],
      t,
    )
    return { shoulder, elbow, wrist, hand: slerp(x.hand, y.hand, t), fist: t < 0.5 ? x.fist : y.fist }
  }
  const leg = (x: Leg, y: Leg, k: number): Leg => {
    const root = along(hip, pelvis.r, k * BONES.hipHalf)
    const [knee, ankle] = blendLimb(
      root,
      [x.hip, x.knee, x.ankle],
      [y.hip, y.knee, y.ankle],
      [BONES.thigh, BONES.shin],
      t,
    )
    const toes = slerp(x.toes, y.toes, t)
    return {
      hip: root,
      knee,
      ankle,
      toes,
      sole: perp(slerp(x.sole, y.sole, t), toes),
      tip: slerp(x.tip, y.tip, t),
      front: unit(lerp(x.front, y.front, t)),
    }
  }
  return {
    hip,
    mid,
    neck,
    head: headAt(neck, chest, face),
    pelvis,
    chest,
    face,
    armL: arm(a.armL, b.armL, -1),
    armR: arm(a.armR, b.armR, 1),
    legL: leg(a.legL, b.legL, -1),
    legR: leg(a.legR, b.legR, 1),
    miss: 0,
  }
}

const flip = (v: V | undefined): V | undefined => v && [v[0], v[1], -v[2]]
const flipTurn = (t: Turn | undefined): Turn | undefined =>
  t && { pitch: t.pitch, side: -(t.side ?? 0), twist: -(t.twist ?? 0), heading: -(t.heading ?? 0) }
const flipArm = (a: ArmSpec): ArmSpec => ({
  fist: a.fist,
  onThigh: a.onThigh,
  to: flip(a.to),
  bend: flip(a.bend),
  upper: flip(a.upper),
  fore: flip(a.fore),
  hand: flip(a.hand),
})
const flipLeg = (l: LegSpec): LegSpec => ({
  ...l,
  floor: l.floor && [l.floor[0], -l.floor[1]],
  to: flip(l.to),
  bend: flip(l.bend),
  thigh: flip(l.thigh),
  shin: flip(l.shin),
  toes: flip(l.toes),
})

/** The same pose on the other side of the body. */
export const mirror = (p: PoseSpec): PoseSpec => ({
  hip: flip(p.hip)!,
  pelvis: flipTurn(p.pelvis),
  chest: flipTurn(p.chest),
  head: flipTurn(p.head),
  armL: flipArm(p.armR),
  armR: flipArm(p.armL),
  legL: flipLeg(p.legR),
  legR: flipLeg(p.legL),
})

/** Left and right alike: write the right side once. */
export const both = (armR: ArmSpec, legR: LegSpec) => ({
  armR,
  legR,
  armL: flipArm(armR),
  legL: flipLeg(legR),
})
export const bothArms = (armR: ArmSpec) => ({ armR, armL: flipArm(armR) })
export const bothLegs = (legR: LegSpec) => ({ legR, legL: flipLeg(legR) })

export { add, along, dir, mul, unit, type V }
