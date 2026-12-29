import { BALL, blend, BONES, HEEL, solve, type Arm, type Leg, type Solved } from './skeleton'
import type { ArrowSpec, Illustration, JointName, Prop, Work } from './types'
import { add, along, cross, dist, dot, len, lerp, mul, perp, rad, sub, unit, type V } from './vec'

/** One path to paint. Shapes arrive already in back-to-front order. */
export interface Shape {
  d: string
  cls: string
  /** Stroke width, for lines and outlines. */
  w?: number
}

export interface Box {
  x0: number
  y0: number
  x1: number
  y1: number
}

type Dot = { c: V; r: number }
type Point = [number, number]

export interface Camera {
  point: (v: V) => Point
  depth: (v: V) => number
  /** Unit vector from the figure toward the viewer. */
  view: V
}

export function camera({ turn, tilt = 8 }: Illustration['camera']): Camera {
  const [ct, st, cp, sp] = [Math.cos(rad(turn)), Math.sin(rad(turn)), Math.cos(rad(tilt)), Math.sin(rad(tilt))]
  const toward = (v: V) => v[0] * st + v[2] * ct
  return {
    point: (v) => [v[0] * ct - v[2] * st, -v[1] * cp + toward(v) * sp],
    depth: (v) => toward(v) * cp + v[1] * sp,
    view: [st * cp, sp, ct * cp],
  }
}

const n = (x: number) => Math.round(x * 100) / 100

const STEPS = 28
const RING = Array.from({ length: STEPS }, (_, i) => {
  const a = (i / STEPS) * Math.PI * 2
  return [Math.cos(a), Math.sin(a)] as const
})

/** Outline of a rubber band stretched around some circles. This is what gives limbs real thickness. */
function wrap(dots: Dot[], cam: Camera): string {
  const points: { p: Point; i: number }[] = []
  dots.forEach(({ c, r }, i) => {
    const [x, y] = cam.point(c)
    for (const [cx, cy] of RING) points.push({ p: [x + cx * r, y + cy * r], i })
  })
  points.sort((a, b) => a.p[0] - b.p[0] || a.p[1] - b.p[1])
  const turnOf = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (list: typeof points) => {
    const out: typeof points = []
    for (const q of list) {
      while (out.length > 1 && turnOf(out[out.length - 2].p, out[out.length - 1].p, q.p) <= 0) out.pop()
      out.push(q)
    }
    out.pop()
    return out
  }
  const hull = [...half(points), ...half([...points].reverse())]
  let d = `M${n(hull[0].p[0])} ${n(hull[0].p[1])}`
  for (let k = 1; k <= hull.length; k++) {
    const [prev, q] = [hull[k - 1], hull[k % hull.length]]
    const r = n(dots[q.i].r)
    // Points from the same circle join with a true arc, so edges stay smooth at any size.
    d += prev.i === q.i ? `A${r} ${r} 0 0 1 ${n(q.p[0])} ${n(q.p[1])}` : `L${n(q.p[0])} ${n(q.p[1])}`
  }
  return `${d}Z`
}

const chain = (dots: Dot[], cam: Camera) => dots.slice(1).map((d, i) => wrap([dots[i], d], cam)).join('')

const mix = (a: V, b: V, t: number) => lerp(a, b, t)

/** Direction the biceps faces: the way the forearm folds. */
function armFront(arm: Arm, s: Solved): V {
  const upper = unit(sub(arm.elbow, arm.shoulder))
  const fore = unit(sub(arm.wrist, arm.elbow))
  return Math.abs(dot(upper, fore)) < 0.97 ? perp(fore, upper) : perp(s.chest.f, upper)
}

export const heelOf = (l: Leg): V => along(along(l.ankle, l.toes, HEEL.ahead), l.sole, HEEL.below)
export const ballOf = (l: Leg): V => along(along(l.ankle, l.toes, BALL.ahead), l.sole, BALL.below)
export const toeOf = (l: Leg): V => along(ballOf(l), l.tip, 5)

interface Part {
  id: string
  dots: Dot[]
  skin: string
  cloth?: string
  face?: string
  depth: number
  far?: boolean
}

/**
 * A plain patch on the front of the head. There are no features, but it slides around
 * the head as it turns, which is what makes the direction of the gaze readable.
 */
function facePlate(s: Solved, cam: Camera): string | undefined {
  if (dot(s.face.f, cam.view) < -0.75) return undefined
  const rim: [number, number, number][] = [
    [-42, 4.5, 8.6],
    [0, 6.2, 8.2],
    [42, 4.5, 8.6],
    [50, -1, 8],
    [44, -7, 6],
    [0, -10, 4.6],
    [-44, -7, 6],
    [-50, -1, 8],
  ]
  const points = rim.map(([angle, up, r]) => {
    let out = along(mul(s.face.f, Math.cos(rad(angle))), s.face.r, Math.sin(rad(angle)))
    const away = dot(out, cam.view)
    // Past the edge of the head, slide along the outline instead of showing through.
    if (away < 0) out = perp(out, cam.view)
    return cam.point(along(along(along(s.head, s.face.u, up), s.face.f, up < 0 ? 2.3 : 0.8), out, r))
  })
  const middle = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const start = middle(points[points.length - 1], points[0])
  return (
    `M${start.map(n).join(' ')}` +
    points.map((p, i) => `Q${p.map(n).join(' ')} ${middle(p, points[(i + 1) % points.length]).map(n).join(' ')}`).join('') +
    'Z'
  )
}

function thighDots(l: Leg): Dot[] {
  return [
    { c: l.hip, r: 8.6 },
    { c: along(mix(l.hip, l.knee, 0.35), l.front, 0.8), r: 8 },
    { c: l.knee, r: 5.6 },
  ]
}
function shinDots(l: Leg): Dot[] {
  return [
    { c: l.knee, r: 5.6 },
    { c: along(mix(l.knee, l.ankle, 0.3), l.front, -1.4), r: 5.5 },
    { c: l.ankle, r: 3.7 },
  ]
}
const footDots = (l: Leg): Dot[] => [
  { c: heelOf(l), r: HEEL.r },
  { c: ballOf(l), r: BALL.r },
  { c: toeOf(l), r: 2.4 },
]
const upperArmDots = (a: Arm): Dot[] => [
  { c: a.shoulder, r: 6.2 },
  { c: mix(a.shoulder, a.elbow, 0.45), r: 5 },
  { c: a.elbow, r: 4.1 },
]
const foreArmDots = (a: Arm): Dot[] => [
  { c: a.elbow, r: 4.1 },
  { c: mix(a.elbow, a.wrist, 0.3), r: 4.2 },
  { c: a.wrist, r: 2.9 },
]
const handDots = (a: Arm): Dot[] =>
  a.fist
    ? [
        { c: along(a.wrist, a.hand, 3), r: 3.6 },
        { c: along(a.wrist, a.hand, 6), r: 4.1 },
      ]
    : [
        { c: along(a.wrist, a.hand, 2), r: 3 },
        { c: along(a.wrist, a.hand, 7), r: 3.7 },
        { c: along(a.wrist, a.hand, BONES.hand), r: 2 },
      ]

/** Where a hand closes around something. */
export const gripOf = (a: Arm): V => along(a.wrist, a.hand, 5.5)

function torsoRings(s: Solved): Dot[][] {
  const ring = (c: V, r: V, half: number, radius: number): Dot[] => [
    { c: along(c, r, -half), r: radius },
    { c: along(c, r, half), r: radius },
  ]
  // The bend between hips and ribs is spread over a curve, so a rounded back looks rounded.
  const curve = (t: number): V => {
    const a = along(s.hip, s.pelvis.u, 6)
    const b = along(s.neck, s.chest.u, -14)
    return lerp(lerp(a, s.mid, t), lerp(s.mid, b, t), t)
  }
  const side = (t: number) => unit(lerp(s.pelvis.r, s.chest.r, t))
  return [
    ring(s.hip, s.pelvis.r, 6.5, 9.6),
    ring(curve(0.25), side(0.25), 5.5, 9),
    ring(curve(0.5), side(0.5), 5, 8.8),
    ring(curve(0.75), side(0.75), 6, 9.2),
    ring(along(s.neck, s.chest.u, -14), s.chest.r, 7.5, 9.8),
    ring(along(s.neck, s.chest.u, -3), s.chest.r, 11.5, 6.6),
  ]
}

function bodyParts(s: Solved, cam: Camera): Part[] {
  const rings = torsoRings(s)
  const wrapRings = (list: Dot[][]) => list.slice(1).map((r, i) => wrap([...list[i], ...r], cam)).join('')
  const depthOf = (dots: Dot[]) => dots.reduce((sum, d) => sum + cam.depth(d.c), 0) / dots.length

  const farther = (a: V, b: V, width: number) => cam.depth(a) - cam.depth(b) < -0.72 * width
  const farArmL = farther(s.armL.shoulder, s.armR.shoulder, 2 * BONES.shoulderHalf)
  const farArmR = farther(s.armR.shoulder, s.armL.shoulder, 2 * BONES.shoulderHalf)
  const farLegL = farther(s.legL.hip, s.legR.hip, 2 * BONES.hipHalf)
  const farLegR = farther(s.legR.hip, s.legL.hip, 2 * BONES.hipHalf)

  const limb = (
    id: string,
    top: Dot[],
    bottom: Dot[],
    end: Dot[],
    far: boolean,
    cloth?: string,
  ): Part[] => [
    { id: `${id}-top`, dots: top, skin: chain(top, cam), cloth, depth: depthOf(top), far },
    { id: `${id}-low`, dots: [...bottom, ...end], skin: chain(bottom, cam) + chain(end, cam), depth: depthOf(bottom), far },
  ]
  const shorts = (l: Leg) => {
    const [hip, bulk] = thighDots(l)
    return chain([{ ...hip, r: 8.8 }, { ...bulk, r: 8.2 }, { c: mix(l.hip, l.knee, 0.55), r: 7.6 }], cam)
  }

  const torsoDots = rings.flat()
  const skull: Dot[] = [
    { c: along(s.head, s.face.u, 2.5), r: 9.2 },
    { c: along(along(s.head, s.face.u, -1.5), s.face.f, 2), r: 8 },
    { c: along(along(s.head, s.face.u, -6), s.face.f, 2.6), r: 6 },
  ]
  const neckDots: Dot[] = [
    { c: along(s.neck, s.chest.u, -1), r: 5.6 },
    { c: along(s.head, s.face.u, -5), r: 4.8 },
  ]
  // Muscle that slopes from the neck to the shoulders.
  const slope: Dot[] = [
    { c: along(s.neck, s.chest.u, 4.5), r: 4.8 },
    { c: along(along(s.neck, s.chest.u, -1), s.chest.r, -12), r: 5 },
    { c: along(along(s.neck, s.chest.u, -1), s.chest.r, 12), r: 5 },
  ]
  return [
    {
      id: 'torso',
      dots: torsoDots,
      skin: wrapRings(rings) + chain(neckDots, cam) + wrap(slope, cam),
      cloth: wrap([...rings[0], ...rings[0].map((d) => ({ c: along(d.c, s.pelvis.u, 6.5), r: 9.2 }))], cam),
      depth: depthOf(torsoDots),
    },
    // The neck belongs to the trunk, and must never be painted across the face.
    {
      id: 'head',
      dots: skull,
      skin: wrap(skull, cam),
      face: facePlate(s, cam),
      depth: Math.max(depthOf(skull), depthOf(torsoDots) + 0.01),
    },
    ...limb('armL', upperArmDots(s.armL), foreArmDots(s.armL), handDots(s.armL), farArmL),
    ...limb('armR', upperArmDots(s.armR), foreArmDots(s.armR), handDots(s.armR), farArmR),
    ...limb('legL', thighDots(s.legL), shinDots(s.legL), footDots(s.legL), farLegL, shorts(s.legL)),
    ...limb('legR', thighDots(s.legR), shinDots(s.legR), footDots(s.legR), farLegR, shorts(s.legR)),
  ]
}

/** Dots for each worked area, and the body part they are painted on. They sit inside the body outline. */
function workDots(s: Solved, work: Work): { part: string; dots: Dot[] }[] {
  const [region, only] = work.split(':') as [string, string | undefined]
  const sides = (['L', 'R'] as const).filter((k) => !only || only === k)
  const legs = (build: (l: Leg) => Dot[], half: 'top' | 'low') =>
    sides.map((k) => ({ part: `leg${k}-${half}`, dots: build(k === 'L' ? s.legL : s.legR) }))
  const arms = (build: (a: Arm, front: V) => Dot[], half: 'top' | 'low') =>
    sides.map((k) => {
      const arm = k === 'L' ? s.armL : s.armR
      return { part: `arm${k}-${half}`, dots: build(arm, armFront(arm, s)) }
    })
  const strip = (a: V, b: V, offset: V, shift: number, spots: [number, number][]): Dot[] =>
    spots.map(([t, r]) => ({ c: along(mix(a, b, t), offset, shift), r }))
  const trunk = (spots: { from: 'hip' | 'neck'; up: number; fwd: number; out: number; r: number }[]) =>
    sides.map((k) => ({
      part: 'torso',
      dots: spots.map(({ from, up, fwd, out, r }) => {
        const f = from === 'hip' ? s.pelvis : s.chest
        const base = from === 'hip' ? s.hip : s.neck
        return { c: along(along(along(base, f.u, up), f.f, fwd), f.r, (k === 'L' ? -1 : 1) * out), r }
      }),
    }))
  switch (region) {
    case 'quads':
      return legs((l) => strip(l.hip, l.knee, l.front, 3, [[0.25, 4.4], [0.6, 4], [0.85, 2.6]]), 'top')
    case 'hamstrings':
      return legs((l) => strip(l.hip, l.knee, l.front, -3, [[0.25, 4.2], [0.6, 3.6], [0.88, 2.2]]), 'top')
    case 'glutes':
      return legs((l) => [
        { c: along(along(l.hip, s.pelvis.f, -3), s.pelvis.u, 1), r: 5.4 },
        { c: along(mix(l.hip, l.knee, 0.14), l.front, -2.6), r: 5 },
      ], 'top')
    case 'hip-flexors':
      return legs((l) => [
        { c: along(along(l.hip, s.pelvis.f, 4), s.pelvis.u, 1.5), r: 4 },
        { c: along(mix(l.hip, l.knee, 0.25), l.front, 3.4), r: 3.8 },
      ], 'top')
    case 'outer-hips':
      return legs((l) => [
        { c: along(l.hip, s.pelvis.u, 1), r: 5.8 },
        { c: mix(l.hip, l.knee, 0.16), r: 5 },
      ], 'top')
    case 'calves':
      return legs((l) => strip(l.knee, l.ankle, l.front, -3, [[0.14, 2.8], [0.32, 3.7], [0.55, 2.4]]), 'low')
    case 'soleus':
      return legs((l) => strip(l.knee, l.ankle, l.front, -1.8, [[0.48, 3], [0.68, 2.6], [0.92, 1.7]]), 'low')
    case 'shins':
      return legs((l) => strip(l.knee, l.ankle, l.front, 1.8, [[0.18, 2.6], [0.45, 2.7], [0.85, 1.8]]), 'low')
    case 'ankles':
      return legs((l) => [{ c: l.ankle, r: 4 }, { c: along(l.ankle, l.sole, 2), r: 3.6 }], 'low')
    case 'core':
      return trunk([
        { from: 'hip', up: 9, fwd: 4, out: 2.5, r: 4.6 },
        { from: 'hip', up: 20, fwd: 4, out: 2.5, r: 4.6 },
        { from: 'neck', up: -19, fwd: 4, out: 2.5, r: 4.2 },
      ])
    case 'obliques':
      return trunk([
        { from: 'hip', up: 10, fwd: 1, out: 7.5, r: 4.6 },
        { from: 'hip', up: 21, fwd: 1, out: 7.5, r: 4.6 },
      ])
    case 'lower-back':
      return trunk([
        { from: 'hip', up: 8, fwd: -4, out: 2.5, r: 4.6 },
        { from: 'hip', up: 21, fwd: -4, out: 2.5, r: 4.2 },
      ])
    case 'upper-back':
      return trunk([
        { from: 'neck', up: -6, fwd: -2, out: 6, r: 4.4 },
        { from: 'neck', up: -17, fwd: -4, out: 5, r: 4.8 },
      ])
    case 'lats':
      return trunk([
        { from: 'neck', up: -12, fwd: -2, out: 10, r: 5 },
        { from: 'neck', up: -25, fwd: -2, out: 6, r: 4 },
      ])
    case 'spine':
      return [
        {
          part: 'torso',
          dots: [
            { c: along(along(s.hip, s.pelvis.u, 4), s.pelvis.f, -5), r: 3.2 },
            ...[0.3, 0.7].map((t) => ({
              c: along(
                lerp(lerp(along(s.hip, s.pelvis.u, 6), s.mid, t), lerp(s.mid, along(s.neck, s.chest.u, -14), t), t),
                unit(lerp(s.pelvis.f, s.chest.f, t)),
                -4.8,
              ),
              r: 3.2,
            })),
            { c: along(along(s.neck, s.chest.u, -12), s.chest.f, -5), r: 3.2 },
            { c: along(along(s.neck, s.chest.u, 0), s.chest.f, -2), r: 2.8 },
          ],
        },
      ]
    case 'chest':
      return trunk([
        { from: 'neck', up: -10, fwd: 4, out: 3.5, r: 5 },
        { from: 'neck', up: -9, fwd: 3.5, out: 10, r: 4.6 },
      ])
    case 'shoulders':
      return arms((a) => [{ c: a.shoulder, r: 4.9 }, { c: mix(a.shoulder, a.elbow, 0.25), r: 4 }], 'top')
    case 'rear-delts':
      return arms((a) => [
        { c: along(a.shoulder, s.chest.f, -2), r: 4 },
        { c: along(mix(a.shoulder, a.elbow, 0.22), s.chest.f, -1.2), r: 3.4 },
      ], 'top')
    case 'biceps':
      return arms((a, f) => strip(a.shoulder, a.elbow, f, 1.4, [[0.3, 3], [0.55, 3.2], [0.8, 2.3]]), 'top')
    case 'triceps':
      return arms((a, f) => strip(a.shoulder, a.elbow, f, -1.4, [[0.25, 3], [0.5, 3.1], [0.8, 2.3]]), 'top')
    case 'forearms':
      return arms((a) => strip(a.elbow, a.wrist, [0, 0, 0], 0, [[0.12, 2.8], [0.35, 2.9], [0.75, 2]]), 'low')
    case 'neck':
      return [
        {
          part: 'torso',
          dots: [
            { c: along(s.neck, s.chest.u, 1), r: 3.8 },
            { c: along(s.head, s.face.u, -5), r: 3.4 },
          ],
        },
      ]
    default:
      throw new Error(`Unknown region ${region}`)
  }
}

interface Layer {
  depth: number
  shapes: Shape[]
  limb?: string
  id?: string
}

function boxFaces(p: Extract<Prop, { kind: 'box' }>, cam: Camera, tone: string): Shape[] {
  const a = rad(p.pitch ?? 0)
  const axes: V[] = [
    [Math.cos(a), Math.sin(a), 0],
    [-Math.sin(a), Math.cos(a), 0],
    [0, 0, 1],
  ]
  const half = p.size.map((x) => x / 2)
  const out: Shape[] = []
  axes.forEach((axis, i) => {
    for (const sign of [1, -1]) {
      const normal = mul(axis, sign)
      if (cam.depth(normal) <= 0.02) continue
      const [j, k] = [(i + 1) % 3, (i + 2) % 3]
      const c = along(p.at, normal, half[i])
      const corner = (u: number, v: number) => cam.point(along(along(c, axes[j], u * half[j]), axes[k], v * half[k]))
      const d = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)]
        .map(([x, y], q) => `${q ? 'L' : 'M'}${n(x)} ${n(y)}`)
        .join('')
      out.push({ d: `${d}Z`, cls: `${tone} face${i === 1 ? '-top' : i === 0 ? '-end' : ''}` })
    }
  })
  return out
}

function propLayer(p: Prop, cam: Camera): Layer {
  const tone = `fig-${p.tone ?? 'prop'}`
  const bias = p.bias ?? 0
  switch (p.kind) {
    case 'box':
      return { depth: cam.depth(p.at) + bias, shapes: boxFaces(p, cam, tone) }
    case 'rod': {
      const d = wrap([{ c: p.from, r: p.r }, { c: p.to, r: p.r }], cam)
      return {
        depth: (cam.depth(p.from) + cam.depth(p.to)) / 2 + bias,
        shapes: [{ d, cls: 'fig-halo', w: 2 }, { d, cls: tone }],
      }
    }
    case 'line': {
      const d = p.points.map((v, i) => `${i ? 'L' : 'M'}${cam.point(v).map(n).join(' ')}`).join('')
      return {
        depth: p.points.reduce((s, v) => s + cam.depth(v), 0) / p.points.length + bias,
        shapes: [{ d, cls: `${tone} fig-line`, w: p.width ?? 1.8 }],
      }
    }
    case 'ball': {
      const d = wrap([{ c: p.at, r: p.r }], cam)
      return { depth: cam.depth(p.at) + bias, shapes: [{ d, cls: 'fig-halo', w: 2 }, { d, cls: tone }] }
    }
  }
}

function propBounds(p: Prop, cam: Camera): Point[] {
  switch (p.kind) {
    case 'box': {
      const a = rad(p.pitch ?? 0)
      return [-0.5, 0.5].flatMap((i) =>
        [-0.5, 0.5].flatMap((j) =>
          [-0.5, 0.5].map((k) => {
            const [x, y, z] = [i * p.size[0], j * p.size[1], k * p.size[2]]
            return cam.point(add(p.at, [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z]))
          }),
        ),
      )
    }
    case 'rod':
      return [cam.point(p.from), cam.point(p.to)]
    case 'line':
      return p.points.map(cam.point)
    case 'ball':
      return [cam.point(p.at)]
  }
}

export function draw(ill: Illustration, s: Solved, pose: number): Shape[] {
  const cam = camera(ill.camera)
  const parts = bodyParts(s, cam)
  const paint = new Map<string, string>()
  for (const work of ill.work) {
    for (const { part, dots } of workDots(s, work)) paint.set(part, (paint.get(part) ?? '') + chain(dots, cam))
  }
  const layers: Layer[] = parts.map((p) => {
    const shade = p.far ? '-far' : ''
    const work = paint.get(p.id)
    return {
      id: p.id,
      limb: p.id.includes('-') ? p.id.split('-')[0] : undefined,
      depth: p.depth,
      shapes: [
        { d: p.skin, cls: 'fig-halo', w: 2.4 },
        { d: p.skin, cls: `fig-body${shade}` },
        ...(p.cloth ? [{ d: p.cloth, cls: `fig-cloth${shade}` }] : []),
        ...(p.face ? [{ d: p.face, cls: 'fig-face' }] : []),
        ...(work ? [{ d: work, cls: `fig-work${shade}` }] : []),
      ],
    }
  })
  layers.push(...(ill.props?.(s, pose) ?? []).map((p) => propLayer(p, cam)))
  layers.sort((a, b) => a.depth - b.depth)

  // Two halves of a limb are painted as one, unless the trunk passes between them:
  // painted apart, the outline of one would cut a line across the joint.
  for (const limb of ['armL', 'armR', 'legL', 'legR']) {
    const first = layers.findIndex((l) => l.limb === limb)
    const second = layers.findLastIndex((l) => l.limb === limb)
    const trunk = layers.find((l) => l.id === 'torso')!.depth
    const behind = trunk - layers[first].depth
    const ahead = layers[second].depth - trunk
    if (behind > 4 && ahead > 4) continue
    // Joined, the limb goes where most of it is.
    const at = behind > ahead ? first : second - 1
    const [back] = layers.splice(first, 1)
    const [front] = layers.splice(second - 1, 1)
    const outlines = [back, front].flatMap((l) => l.shapes.filter((x) => x.cls === 'fig-halo'))
    const fills = [back, front].flatMap((l) => l.shapes.filter((x) => x.cls !== 'fig-halo'))
    layers.splice(at, 0, { ...front, shapes: [...outlines, ...fills] })
  }
  return layers.flatMap((l) => l.shapes)
}

export function jointAt(s: Solved, name: JointName): V {
  switch (name) {
    case 'hip':
    case 'head':
    case 'neck':
    case 'mid':
      return s[name]
    case 'face':
      return along(s.head, s.face.f, 13)
    case 'wristL':
      return gripOf(s.armL)
    case 'wristR':
      return gripOf(s.armR)
    case 'elbowL':
      return s.armL.elbow
    case 'elbowR':
      return s.armR.elbow
    case 'kneeL':
      return s.legL.knee
    case 'kneeR':
      return s.legR.knee
    case 'ankleL':
      return s.legL.ankle
    case 'ankleR':
      return s.legR.ankle
    case 'toeL':
      return toeOf(s.legL)
    case 'toeR':
      return toeOf(s.legR)
    case 'heelL':
      return heelOf(s.legL)
    case 'heelR':
      return heelOf(s.legR)
  }
}

/** The real path of a joint from one pose to the next, with a head on the end. */
export function arrow(ill: Illustration, spec: ArrowSpec, from: Solved, to: Solved): Shape[] {
  const cam = camera(ill.camera)
  const [dx, dy] = spec.shift ?? [0, 0]
  let points = Array.from({ length: 25 }, (_, i): Point => {
    const [x, y] = cam.point(jointAt(blend(from, to, i / 24), spec.joint))
    return [x + dx, y + dy]
  })
  const lengthOf = (list: Point[]) =>
    list.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - list[i][0], p[1] - list[i][1]), 0)
  const total = lengthOf(points)
  if (total < 1) return []
  // Small movements get a longer arrow in the same direction, or they would not be seen.
  const MIN = 16
  if (total < MIN) {
    const [a, b] = [points[0], points[24]]
    const span = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const k = MIN / span
    points = [a, [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]]
  }
  const end = points[points.length - 1]
  let i = points.length - 2
  while (i > 0 && Math.hypot(end[0] - points[i][0], end[1] - points[i][1]) < 6) i--
  const angle = Math.atan2(end[1] - points[i][1], end[0] - points[i][0])
  const wing = (a: number): Point => [end[0] - 6.5 * Math.cos(angle + a), end[1] - 6.5 * Math.sin(angle + a)]
  const at = ([x, y]: Point) => `${n(x)} ${n(y)}`
  const d = `M${points.map(at).join('L')}M${at(wing(0.6))}L${at(end)}L${at(wing(-0.6))}`
  return [
    { d, cls: 'fig-arrow-halo', w: 5.6 },
    { d, cls: 'fig-arrow', w: 2.7 },
  ]
}

const solvedCache = new WeakMap<Illustration, Solved[]>()
export function solvedPoses(ill: Illustration): Solved[] {
  let list = solvedCache.get(ill)
  if (!list) solvedCache.set(ill, (list = ill.poses.map(solve)))
  return list
}

/** Everything the body covers in a pose, plus the props that ask to be in frame. */
export function bounds(ill: Illustration, poses: number[], live?: Solved): Box {
  const cam = camera(ill.camera)
  const box: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }
  const grow = ([x, y]: Point, r: number) => {
    box.x0 = Math.min(box.x0, x - r)
    box.x1 = Math.max(box.x1, x + r)
    box.y0 = Math.min(box.y0, y - r)
    box.y1 = Math.max(box.y1, y + r)
  }
  for (const i of poses) {
    const s = live ?? solvedPoses(ill)[i]
    if (ill.focus) {
      for (const joint of ill.focus) grow(cam.point(jointAt(s, joint)), 12)
      continue
    }
    for (const part of bodyParts(s, cam)) for (const d of part.dots) grow(cam.point(d.c), d.r)
    for (const p of ill.props?.(s, i) ?? []) if (p.fit) for (const q of propBounds(p, cam)) grow(q, 2)
  }
  return box
}

/** Every circle that makes up the body, used by tests to check contact with the floor. */
export const bodyDots = (s: Solved): Dot[] =>
  bodyParts(s, camera({ turn: 0 })).flatMap((p) => p.dots)

export { cross, dist, len }
