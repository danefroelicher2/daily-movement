import { useMemo, useState } from 'react'
import { PaceChart } from '../components/PaceChart'
import { weeklyTargets } from '../data/schedule'
import { format, fromKey, toKey, weekdayIndex, weekOf, type DateKey } from '../lib/dates'
import { completion } from '../lib/plan'
import {
  clock,
  qigongDone,
  qigongStreak,
  runHistory,
  secondsPerMile,
  suggestedChoice,
  weekTotals,
  type RunEntry,
} from '../lib/progress'
import { useApp } from '../lib/store'

const targets = [
  { track: 'mobility', label: 'Mobility' },
  { track: 'run', label: 'Running' },
  { track: 'lifting', label: 'Lifting' },
  { track: 'plyometrics', label: 'Plyometrics' },
] as const

export function Progress({ today }: { today: DateKey }) {
  const { days } = useApp()
  const totals = weekTotals(days, today)
  const streak = qigongStreak(days, today)
  const runs = useMemo(() => runHistory(days), [days])
  const [monday, , , , , , sunday] = weekOf(today)
  const day = (key: DateKey) => format(key, { month: 'short', day: 'numeric' })

  return (
    <>
      <h1 className="page-title">Progress</h1>
      <section aria-labelledby="h-week">
        <div className="block-head">
          <h2 id="h-week">This week</h2>
          <p>
            {day(monday)} to {day(sunday)}
          </p>
        </div>
        <ul className="targets">
          {targets.map(({ track, label }) => (
            <li key={track}>
              <p>
                <span>{label}</span>
                <span>
                  <strong>{totals[track]}</strong> of {weeklyTargets[track]}
                </span>
              </p>
              <div className="pips" aria-hidden="true">
                {Array.from({ length: weeklyTargets[track] }, (_, i) => (
                  <i key={i} data-done={i < totals[track] || undefined} />
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="block" aria-labelledby="h-streak">
        <div className="block-head">
          <h2 id="h-streak">Qigong streak</h2>
        </div>
        <p className="streak">
          <strong>{streak}</strong> {streak === 1 ? 'day' : 'days'} in a row
        </p>
        <p className="muted">
          {qigongDone(days.get(today))
            ? 'Today is done.'
            : streak > 0
              ? 'Today is still open. Finish all 8 movements to add to it.'
              : 'Finish all 8 movements today to start one.'}
        </p>
      </section>

      <Calendar today={today} />

      <section className="block" aria-labelledby="h-runs">
        <div className="block-head">
          <h2 id="h-runs">Runs</h2>
          {runs.length > 0 && <p>{runs.length} logged</p>}
        </div>
        {runs.length === 0 ? (
          <p className="notice">Log distance and time on a run day, and your pace shows up here.</p>
        ) : (
          <>
            {runs.length > 1 ? (
              <PaceChart runs={runs} today={today} />
            ) : (
              <p className="notice">The pace chart starts with your second run.</p>
            )}
            <RunList runs={runs} />
          </>
        )}
      </section>
    </>
  )
}

const shade = (share: number) => (share === 0 ? 0 : share < 0.5 ? 1 : share < 1 ? 2 : 3)

function Calendar({ today }: { today: DateKey }) {
  const { days } = useApp()
  const [month, setMonth] = useState(`${today.slice(0, 7)}-01`)
  const start = fromKey(month)
  const move = (by: number) => setMonth(toKey(new Date(start.getFullYear(), start.getMonth() + by, 1, 12)))
  const length = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate()
  const keys = Array.from({ length }, (_, i) => `${month.slice(0, 8)}${String(i + 1).padStart(2, '0')}`)

  return (
    <section className="block" aria-labelledby="h-month">
      <div className="block-head month-head">
        <h2 id="h-month" aria-live="polite">
          {format(month, { month: 'long', year: 'numeric' })}
        </h2>
        <div>
          <button type="button" aria-label="Previous month" onClick={() => move(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next month"
            disabled={month.slice(0, 7) >= today.slice(0, 7)}
            onClick={() => move(1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
      <div className="month" aria-hidden="true">
        {weekOf(today).map((key) => (
          <span key={key}>{format(key, { weekday: 'narrow' })}</span>
        ))}
      </div>
      <ol className="month">
        {keys.map((key, i) => {
          const record = days.get(key)
          const { done, total } = record ? completion(record, suggestedChoice(days, record)) : { done: 0, total: 1 }
          const column = i === 0 ? { gridColumnStart: weekdayIndex(key) + 1 } : undefined
          if (key > today) {
            return (
              <li key={key} style={column} className="ahead">
                {i + 1}
              </li>
            )
          }
          const label = record ? `${done} of ${total} done` : 'nothing recorded'
          return (
            <li key={key} style={column}>
              <a
                href={key === today ? '#/today' : `#/day/${key}`}
                data-shade={shade(done / total)}
                data-today={key === today || undefined}
                aria-label={`${format(key, { month: 'long', day: 'numeric' })}${key === today ? ', today' : ''}: ${label}`}
              >
                {i + 1}
              </a>
            </li>
          )
        })}
      </ol>
      <p className="month-legend">
        {['None', 'Started', 'Half or more', 'All done'].map((label, i) => (
          <span key={label}>
            <i data-shade={i} />
            {label}
          </span>
        ))}
      </p>
    </section>
  )
}

const FIRST = 8

function RunList({ runs }: { runs: RunEntry[] }) {
  const [all, setAll] = useState(false)
  const newest = [...runs].reverse()
  return (
    <>
      <ul className="rows run-list">
        {(all ? newest : newest.slice(0, FIRST)).map((r) => (
          <li key={`${r.date}${r.key}`}>
            <a href={`#/day/${r.date}`}>
              <span>
                <strong>{r.title}</strong>
                <span>{format(r.date, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </span>
              <span>
                <strong>{clock(secondsPerMile(r))} per mile</strong>
                <span>
                  {r.miles} mi in {clock(r.seconds)}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      {!all && newest.length > FIRST && (
        <button type="button" className="text-button" onClick={() => setAll(true)}>
          Show all {newest.length} runs
        </button>
      )}
    </>
  )
}
