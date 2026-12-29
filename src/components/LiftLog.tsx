import { useState } from 'react'
import { format } from '../lib/dates'
import type { SetLog } from '../lib/plan'
import { lastLift } from '../lib/progress'
import { setLift, useApp } from '../lib/store'

interface Props {
  date: string
  exerciseId: string
  sets: number
  /** Holds log seconds instead of reps. */
  timed: boolean
}

const show = (n: number | null) => (n === null ? '' : String(n))
const read = (text: string): number | null => {
  const n = Number(text.replace(',', '.'))
  return text.trim() === '' || !Number.isFinite(n) || n < 0 ? null : n
}

const describe = (s: SetLog, unit: string) =>
  s.weight !== null && s.reps !== null
    ? `${s.weight} lb x ${s.reps}`
    : s.weight !== null
      ? `${s.weight} lb`
      : `${s.reps} ${unit}`

export function LiftLog({ date, exerciseId, sets, timed }: Props) {
  const { days } = useApp()
  const saved = days.get(date)?.lifts[exerciseId] ?? []
  const [rows, setRows] = useState(() =>
    Array.from({ length: Math.max(sets, saved.length) }, (_, i) => ({
      weight: show(saved[i]?.weight ?? null),
      reps: show(saved[i]?.reps ?? null),
    })),
  )
  const last = lastLift(days, exerciseId, date)
  const unit = timed ? 'seconds' : 'reps'

  const change = (index: number, field: 'weight' | 'reps', value: string) => {
    const next = rows.map((r, i) => (i === index ? { ...r, [field]: value } : r))
    setRows(next)
    setLift(date, exerciseId, next.map((r) => ({ weight: read(r.weight), reps: read(r.reps) })))
  }

  return (
    <section className="lift">
      <h2>Log your sets</h2>
      <p className="lift-last">
        {last
          ? `Last time, ${format(last.date, { month: 'short', day: 'numeric' })}: ${last.sets
              .filter((s) => s.weight !== null || s.reps !== null)
              .map((s) => describe(s, unit))
              .join(', ')}`
          : 'Optional. Leave the weight empty for bodyweight.'}
      </p>
      <ol>
        {rows.map((r, i) => (
          <li key={i}>
            <span>Set {i + 1}</span>
            <label>
              <span className="sr">Set {i + 1} weight</span>
              <input
                inputMode="decimal"
                value={r.weight}
                placeholder={show(last?.sets[i]?.weight ?? null)}
                onChange={(e) => change(i, 'weight', e.target.value)}
              />
              lb
            </label>
            <label>
              <span className="sr">
                Set {i + 1} {unit}
              </span>
              <input
                inputMode="numeric"
                value={r.reps}
                placeholder={show(last?.sets[i]?.reps ?? null)}
                onChange={(e) => change(i, 'reps', e.target.value)}
              />
              {timed ? 'sec' : 'reps'}
            </label>
          </li>
        ))}
      </ol>
    </section>
  )
}
