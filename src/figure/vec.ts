export type V = readonly [number, number, number]

export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k]
/** a + b * k, the workhorse for "from here, that far along there". */
export const along = (a: V, b: V, k: number): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: V, b: V): V => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
export const len = (a: V) => Math.hypot(a[0], a[1], a[2])
export const dist = (a: V, b: V) => len(sub(a, b))
export const unit = (a: V): V => {
  const l = len(a)
  return l < 1e-6 ? [0, 0, 0] : mul(a, 1 / l)
}
export const lerp = (a: V, b: V, t: number): V => along(mul(a, 1 - t), b, t)
/** The part of a at right angles to n, as a unit vector. */
export const perp = (a: V, n: V): V => unit(along(a, n, -dot(a, n)))

export const rad = (deg: number) => (deg * Math.PI) / 180

/**
 * A direction for a limb, in degrees as seen from the side:
 * 0 hangs down, 90 points forward, 180 points up, negative goes behind.
 * `out` swings it toward the figure's right (positive) or left (negative).
 */
export const dir = (deg: number, out = 0): V => [
  Math.sin(rad(deg)) * Math.cos(rad(out)),
  -Math.cos(rad(deg)) * Math.cos(rad(out)),
  Math.sin(rad(out)),
]

export function slerp(a: V, b: V, t: number): V {
  const c = Math.min(1, Math.max(-1, dot(a, b)))
  const angle = Math.acos(c)
  if (angle < 1e-3 || Math.PI - angle < 1e-3) return t < 0.5 && angle > 1 ? a : unit(lerp(a, b, t))
  const s = Math.sin(angle)
  return along(mul(a, Math.sin((1 - t) * angle) / s), b, Math.sin(t * angle) / s)
}
