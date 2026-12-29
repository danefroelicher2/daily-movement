import { memo, useEffect, useRef, useState } from 'react'
import { illustrations } from './poses'
import { arrow, bounds, camera, draw, solvedPoses, type Box, type Shape } from './render'
import { blend, type Solved } from './skeleton'
import type { Illustration } from './types'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Fits the body into a picture of this shape, with room to breathe. */
function viewBox(box: Box, ratio: number): string {
  const pad = 13
  let w = Math.max(box.x1 - box.x0 + 2 * pad, 80)
  let h = Math.max(box.y1 - box.y0 + 2 * pad, 80 / ratio)
  if (w / h < ratio) w = h * ratio
  else h = w / ratio
  const cx = (box.x0 + box.x1) / 2
  const cy = (box.y0 + box.y1) / 2
  return [cx - w / 2, cy - h / 2, w, h].map((v) => v.toFixed(1)).join(' ')
}

/** Lying figures get a wider picture, so they are not a small strip in a tall square. */
export function shapeOf(id: string): number {
  const box = bounds(illustrations[id], allPoses(illustrations[id]))
  return Math.min(1.5, Math.max(1, (box.x1 - box.x0 + 26) / (box.y1 - box.y0 + 26)))
}

interface SceneProps {
  ill: Illustration
  solved: Solved
  pose: number
  view: string
  arrows?: Shape[]
  title?: string
}

function Scene({ ill, solved, pose, view, arrows = [], title }: SceneProps) {
  const cam = camera(ill.camera)
  const under = cam.point([solved.hip[0], 0, solved.hip[2]])
  const box = bounds({ ...ill, focus: undefined }, [pose], solved)
  // Zoomed-in pictures would otherwise get very heavy arrows.
  const zoom = Math.min(1, Number(view.split(' ')[2]) / 170)
  return (
    <svg className="figure" viewBox={view} role={title ? 'img' : undefined} aria-label={title} aria-hidden={!title}>
      {ill.floor !== false && (
        <ellipse
          className="fig-floor"
          cx={(box.x0 + box.x1) / 2}
          cy={under[1] + 1}
          rx={(box.x1 - box.x0) / 2 + 22}
          ry={Math.max(9, 60 * Math.sin(((ill.camera.tilt ?? 8) * Math.PI) / 180))}
        />
      )}
      {draw(ill, solved, pose).map((s, i) => (
        <path key={i} d={s.d} className={s.cls} strokeWidth={s.w} />
      ))}
      {arrows.map((s, i) => (
        <path key={i} d={s.d} className={s.cls} strokeWidth={s.w! * zoom} />
      ))}
    </svg>
  )
}

function arrowsFor(ill: Illustration, pose: number): Shape[] {
  const list = solvedPoses(ill)
  const order = orderOf(ill)
  const next = order[(order.indexOf(pose) + 1) % order.length]
  return (ill.arrows ?? [])
    .filter((a) => (a.on ? a.on.includes(pose) : true))
    .flatMap((a) => arrow(ill, a, list[pose], list[next]))
}

function orderOf(ill: Illustration): number[] {
  if (ill.order) return ill.order
  const up = ill.poses.map((_, i) => i)
  return [...up, ...up.slice(1, -1).reverse()]
}

const allPoses = (ill: Illustration) => ill.poses.map((_, i) => i)
export const keyPose = (ill: Illustration) => ill.key ?? ill.poses.length - 1

/** One pose, drawn still. */
export const Still = memo(function Still({
  id,
  pose,
  ratio = 1,
  arrows = false,
  tight = false,
  label,
}: {
  id: string
  pose?: number
  ratio?: number
  arrows?: boolean
  /** Fit this pose alone. Otherwise all poses of the move share one scale. */
  tight?: boolean
  label?: string
}) {
  const ill = illustrations[id]
  const index = pose ?? keyPose(ill)
  return (
    <Scene
      ill={ill}
      solved={solvedPoses(ill)[index]}
      pose={index}
      view={viewBox(bounds(ill, tight ? [index] : allPoses(ill)), ratio)}
      arrows={arrows ? arrowsFor(ill, index) : undefined}
      title={label}
    />
  )
})

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2)

/** The whole movement, looping, with play and pause. */
export function Motion({
  id,
  name,
  ratio = 1,
  bare = false,
}: {
  id: string
  name: string
  ratio?: number
  /** Leave out the caption and the pause button. */
  bare?: boolean
}) {
  const ill = illustrations[id]
  const [playing, setPlaying] = useState(() => !reducedMotion())
  const [time, setTime] = useState(0)
  const clock = useRef(0)
  const order = orderOf(ill)
  const move = ill.move ?? 1.2
  const rest = ill.rest ?? 0.6
  const beat = move + rest

  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      // A long gap means the screen was off: carry on from the same spot. The first frame can be
      // stamped slightly before it was asked for, so time is never allowed to run backwards.
      clock.current += Math.max(0, Math.min(0.1, (now - last) / 1000))
      last = now
      setTime(clock.current)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing])

  const step = Math.floor(time / beat) % order.length
  const from = order[step]
  const to = order[(step + 1) % order.length]
  const progress = ease(Math.min(1, Math.max(0, ((time % beat) - rest) / move)))
  const poses = solvedPoses(ill)
  const shown = progress < 0.5 ? from : to

  return (
    <div className="motion">
      <Scene
        ill={ill}
        solved={blend(poses[from], poses[to], progress)}
        pose={shown}
        view={viewBox(bounds(ill, allPoses(ill)), ratio)}
        title={`${name}, animated`}
      />
      <div className="motion-bar" hidden={bare}>
        <p>{ill.poses[shown].label}</p>
        <button type="button" className="motion-toggle" onClick={() => setPlaying(!playing)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={playing ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z'} />
          </svg>
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>
    </div>
  )
}
