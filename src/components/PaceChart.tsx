import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { addDays, format, fromKey, type DateKey } from '../lib/dates'
import { clock, secondsPerMile, type RunEntry } from '../lib/progress'

const HEIGHT = 230
const PAD = { top: 14, right: 14, bottom: 28, left: 46 }
const RECENT_DAYS = 84
/** Beyond this many, dots merge into a smear and the line alone reads better. */
const MAX_DOTS = 40

const time = (key: DateKey) => fromKey(key).getTime()
const short = (key: DateKey) => format(key, { month: 'short', day: 'numeric' })

/** Round pace steps, so the axis reads 9:00, 9:30, 10:00. */
export function paceTicks(low: number, high: number): number[] {
  const step = [5, 10, 15, 30, 60, 120, 300, 600, 1800, 3600].find((s) => (high - low) / s <= 4) ?? 7200
  const first = Math.floor(low / step) * step
  const last = Math.max(first + step, Math.ceil(high / step) * step)
  return Array.from({ length: Math.round((last - first) / step) + 1 }, (_, i) => first + i * step)
}

/** Pace over time, one line per kind of run: mixing them would only zigzag. */
export function PaceChart({ runs, today }: { runs: RunEntry[]; today: DateKey }) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(350)
  const [all, setAll] = useState(false)
  const [picked, setPicked] = useState<RunEntry | null>(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const watch = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  const cutoff = addDays(today, -RECENT_DAYS)
  const recent = runs.filter((r) => r.date >= cutoff)
  const hasOlder = recent.length < runs.length
  const shown = all || recent.length === 0 ? runs : recent
  // Colors follow the kind of run, taken from the full history so a filter never repaints them.
  const kinds = [...new Set(runs.map((r) => r.key))]
  const color = (key: string) => `var(--series-${Math.min(kinds.indexOf(key), 2) + 1})`
  const title = (key: string) => runs.findLast((r) => r.key === key)!.title

  const paces = shown.map(secondsPerMile)
  const ticks = paceTicks(Math.min(...paces), Math.max(...paces))
  const [fast, slow] = [ticks[0], ticks[ticks.length - 1]]
  const [first, last] = [time(shown[0].date), time(shown[shown.length - 1].date)]
  const right = width - PAD.right
  const x = (key: DateKey) =>
    first === last ? (PAD.left + right) / 2 : PAD.left + 8 + ((time(key) - first) / (last - first)) * (right - PAD.left - 16)
  // Faster is a smaller number, and it belongs at the top.
  const y = (pace: number) => PAD.top + ((pace - fast) / (slow - fast)) * (HEIGHT - PAD.top - PAD.bottom)

  const current = picked && shown.includes(picked) ? picked : shown[shown.length - 1]
  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const [px, py] = [e.clientX - rect.left, e.clientY - rect.top]
    const far = (r: RunEntry) => Math.hypot(x(r.date) - px, (y(secondsPerMile(r)) - py) / 4)
    setPicked(shown.reduce((a, b) => (far(b) < far(a) ? b : a)))
  }

  return (
    <div className="pace">
      {hasOlder && recent.length > 0 && (
        <div className="filters" role="group" aria-label="Time range">
          <button type="button" aria-pressed={!all} onClick={() => setAll(false)}>
            Last 12 weeks
          </button>
          <button type="button" aria-pressed={all} onClick={() => setAll(true)}>
            All runs
          </button>
        </div>
      )}
      <p className="pace-readout">
        <strong>{clock(secondsPerMile(current))} per mile</strong>
        <span>
          {current.title}, {short(current.date)}
        </span>
      </p>
      <div ref={box}>
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={`Pace over time for ${shown.length} runs. Every run is listed below.`}
          onPointerDown={pick}
          onPointerMove={pick}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line className="pace-grid" x1={PAD.left} x2={right} y1={y(t)} y2={y(t)} />
              <text x={PAD.left - 8} y={y(t)} dy="0.35em" textAnchor="end">
                {clock(t)}
              </text>
            </g>
          ))}
          <line className="pace-cross" x1={x(current.date)} x2={x(current.date)} y1={PAD.top} y2={HEIGHT - PAD.bottom} />
          {kinds.map((key) => {
            const own = shown.filter((r) => r.key === key)
            const points = own.map((r) => `${x(r.date)},${y(secondsPerMile(r))}`)
            return (
              <g key={key} style={{ color: color(key) }}>
                <polyline className="pace-line" points={points.join(' ')} />
                {own
                  .filter((r) => shown.length <= MAX_DOTS || r === own[own.length - 1])
                  .map((r) => (
                    <circle key={r.date} className="pace-dot" cx={x(r.date)} cy={y(secondsPerMile(r))} r="4.5" />
                  ))}
              </g>
            )
          })}
          <circle
            className="pace-dot"
            style={{ color: color(current.key) }}
            cx={x(current.date)}
            cy={y(secondsPerMile(current))}
            r="7"
          />
          <text x={PAD.left} y={HEIGHT - 6}>
            {short(shown[0].date)}
          </text>
          {first !== last && (
            <text x={right} y={HEIGHT - 6} textAnchor="end">
              {short(shown[shown.length - 1].date)}
            </text>
          )}
        </svg>
      </div>
      <p className="pace-legend">
        {kinds.map((key) => (
          <span key={key}>
            <i style={{ background: color(key) }} />
            {title(key)}
          </span>
        ))}
        <span>Higher is faster</span>
      </p>
    </div>
  )
}
