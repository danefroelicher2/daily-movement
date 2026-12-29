import { useEffect, useMemo, useRef, useState } from 'react'
import { LiftLog } from '../components/LiftLog'
import { RunForm } from '../components/RunForm'
import { exerciseById, qigongGuidance } from '../data/exercises'
import { Motion, shapeOf, Still } from '../figure/Figure'
import { illustrations } from '../figure/poses'
import {
  advance,
  back,
  guidedItems,
  keysOf,
  leave,
  MOBILITY_MINUTES,
  pause,
  startGuided,
  startHold,
  timeLeft,
  type GuidedState,
} from '../lib/guided'
import { buildDay, type PlannedItem, type SectionId } from '../lib/plan'
import { clock, suggestedChoice } from '../lib/progress'
import { go } from '../lib/router'
import { primeSound, signal, useAwake } from '../lib/signals'
import { openDay, setChecked, setGuided, setRun, setSettings, useApp } from '../lib/store'

const titles: Record<SectionId, string> = { morning: 'Qigong', main: 'Main session', mobility: 'Mobility' }

export function Guided({ date, section }: { date: string; section: SectionId }) {
  const { days, guided, settings } = useApp()
  const day = useMemo(() => days.get(date) ?? buildDay(date), [days, date])
  const suggestion = useMemo(() => suggestedChoice(days, day), [days, day])
  const items = guidedItems(day, section, suggestion)
  const id = `${date}/${section}`
  const saved = guided[id]
  const [initial] = useState(() => startGuided(day, items))
  const state = saved?.keys === keysOf(items) ? saved : initial
  const [finished, setFinished] = useState<GuidedState['results'] | null>(null)
  const [now, setNow] = useState(() => Date.now())
  useAwake()

  const item = items[Math.min(state.index, items.length - 1)]
  const update = (next: GuidedState) => {
    setNow(Date.now())
    if (next.index >= items.length) {
      setGuided(id, null)
      setFinished(next.results)
    } else setGuided(id, next)
  }

  useEffect(() => {
    openDay(date)
  }, [date])

  const ticking = !finished && (state.timer !== null || state.sessionEndsAt !== null)
  const lastTick = useRef(0)
  const live = useRef({ state, item, update })
  live.current = { state, item, update }
  useEffect(() => {
    if (!ticking) return
    const tick = () => {
      const { state: s, item: current, update: save } = live.current
      const time = Date.now()
      setNow(time)
      let next = advance(s, current, time)
      if (next !== s) signal(next.timer?.phase === 'work' ? 'go' : 'end')
      else if (s.timer && s.timer.paused === undefined) {
        const seconds = Math.ceil(timeLeft(s.timer, time) / 1000)
        if (seconds <= 3 && seconds !== lastTick.current) signal('tick')
        lastTick.current = seconds
      }
      if (next.sessionEndsAt !== null && !next.sessionRang && time >= next.sessionEndsAt) {
        next = { ...next, sessionRang: true }
        signal('end')
      }
      if (next !== s) save(next)
    }
    const timer = setInterval(tick, 200)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [ticking])

  // While a hold runs, the picture shrinks to the held position so the countdown is on screen.
  const holding = state.timer !== null
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [state.index, state.begun, holding, finished])

  const close = () => go(`day/${date}`, { replace: true })
  const picked = day.sections.find((s) => s.id === section)?.options ? (day.choice ?? suggestion) : undefined

  if (!item) {
    return (
      <main className="guided guided-plain">
        <h1>Nothing to guide here</h1>
        <button type="button" className="button" onClick={close}>
          Back to the day
        </button>
      </main>
    )
  }

  if (finished) {
    const done = items.filter((i) => finished[i.key] === 'done').length
    const skipped = items.filter((i) => finished[i.key] === 'skipped')
    return (
      <main className="guided guided-plain">
        <h1>Session finished</h1>
        <p>
          {done} {done === 1 ? 'movement' : 'movements'} checked off.
        </p>
        {skipped.length > 0 && <p>Skipped: {skipped.map((i) => i.title).join(', ')}.</p>}
        <button type="button" className="button" onClick={close}>
          Back to the day
        </button>
      </main>
    )
  }

  if (!state.begun) {
    const intro = day.sections.find((s) => s.id === section)?.intro
    return (
      <main className="guided guided-plain" onPointerDown={primeSound}>
        <button type="button" className="text-button" onClick={close}>
          Close
        </button>
        <h1>{titles[section]}</h1>
        {intro && <p>{intro}</p>}
        {section === 'morning' && <p>{qigongGuidance}</p>}
        <ol className="plan-list">
          {items.map((i) => (
            <li key={i.key}>
              <strong>{i.title}</strong>
              <span>{i.detail}</span>
            </li>
          ))}
        </ol>
        {state.index > 0 && <p>Starting at {item.title}, your first unchecked movement.</p>}
        <div className="guided-bar single">
          <button type="button" className="button" onClick={() => update({ ...state, begun: true })}>
            Begin
          </button>
        </div>
      </main>
    )
  }

  const exercise = item.exerciseId ? exerciseById.get(item.exerciseId) : undefined
  const p = item.prescription
  const last = state.index === items.length - 1
  const allSets = p !== undefined && state.sets >= p.sets
  const ready = !p || p.sets === 1 ? p?.seconds === undefined || allSets : allSets

  return (
    <main className="guided" onPointerDown={primeSound}>
      <header className="guided-head">
        <button type="button" className="text-button" onClick={close}>
          Leave
        </button>
        <p>
          {state.index + 1} of {items.length}
        </p>
        <button
          type="button"
          className="text-button"
          aria-pressed={!settings.sound}
          onClick={() => setSettings({ sound: !settings.sound })}
        >
          {settings.sound ? 'Mute' : 'Unmute'}
        </button>
      </header>
      <div className="segments" aria-hidden="true">
        {items.map((i, n) => (
          <i key={i.key} data-state={n === state.index ? 'now' : state.results[i.key]} />
        ))}
      </div>
      {section === 'mobility' && <SessionTimer state={state} now={now} onChange={update} />}

      <div className="guided-body" key={item.key}>
        {!illustrations[item.picture] ? null : holding && exercise?.category !== 'plyometrics' ? (
          <div className="motion">
            <Still id={item.picture} ratio={1.5} label={`${item.title}, the position to hold`} />
          </div>
        ) : (
          <Motion
            id={item.picture}
            name={item.title}
            ratio={Math.max(holding ? 1.5 : 1.12, shapeOf(item.picture))}
            bare={holding}
          />
        )}
        <div className="guided-text">
          <h1>{item.title}</h1>
          <p className="guided-amount">{item.detail}</p>
          {exercise && !holding && <p className="guided-cue">{exercise.cue}</p>}
          {item.note && <p className="guided-cue">{item.note}</p>}
          {exercise?.caution && <p className="alert">{exercise.caution}</p>}
          {p?.seconds !== undefined ? (
            <Hold item={item} state={state} now={now} onChange={update} />
          ) : (
            p && p.sets > 1 && <SetCounter sets={p.sets} done={state.sets} onChange={(sets) => update({ ...state, sets })} />
          )}
          {item.logsRun && (
            <RunForm log={day.runs[item.key]} onSave={(log) => setRun(date, item.key, log)} />
          )}
          {item.exerciseId && p && item.track === 'lifting' && !holding && (
            <LiftLog date={date} exerciseId={item.exerciseId} sets={p.sets} timed={p.seconds !== undefined} />
          )}
          {exercise && (
            <details>
              <summary>How to do it</summary>
              <p>
                <strong>Setup.</strong> {exercise.setup}
              </p>
              <ol className="steps">
                {exercise.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              <p>
                <strong>Avoid.</strong> {exercise.mistake}
              </p>
              <p>
                <strong>Easier.</strong> {exercise.easier}
              </p>
            </details>
          )}
        </div>
      </div>

      <div className="guided-bar">
        <button type="button" className="button quiet" disabled={state.index === 0} onClick={() => update(back(state))}>
          Back
        </button>
        <button type="button" className="button quiet" onClick={() => update(leave(state, item.key, 'skipped'))}>
          Skip
        </button>
        <button
          type="button"
          className={`button${ready ? '' : ' soft'}`}
          onClick={() => {
            setChecked(date, [item.key], true, picked)
            update(leave(state, item.key, 'done'))
          }}
        >
          {last ? 'Done, finish' : 'Done'}
        </button>
      </div>
    </main>
  )
}

function SetCounter({ sets, done, onChange }: { sets: number; done: number; onChange: (sets: number) => void }) {
  const complete = done >= sets
  return (
    <div className="sets">
      <div>
        <p aria-live="polite">{complete ? 'All sets finished' : `Set ${done + 1} of ${sets}`}</p>
        <Dots sets={sets} done={done} />
      </div>
      {complete ? (
        <button type="button" className="text-button" onClick={() => onChange(sets - 1)}>
          Undo
        </button>
      ) : (
        <button type="button" className="button" onClick={() => onChange(done + 1)}>
          Set finished
        </button>
      )}
    </div>
  )
}

const Dots = ({ sets, done }: { sets: number; done: number }) => (
  <span className="dots" aria-hidden="true">
    {Array.from({ length: sets }, (_, i) => (
      <i key={i} data-done={i < done || undefined} />
    ))}
  </span>
)

interface HoldProps {
  item: PlannedItem
  state: GuidedState
  now: number
  onChange: (s: GuidedState) => void
}

function Hold({ item, state, now, onChange }: HoldProps) {
  const p = item.prescription!
  const t = state.timer
  const complete = state.sets >= p.sets
  const sideName = p.perSide ? (state.side === 0 ? 'First side' : 'Second side') : 'Hold'
  const seconds = t ? Math.ceil(timeLeft(t, now) / 1000) : p.seconds!
  const heading = !t
    ? complete
      ? 'All sets finished'
      : `Set ${state.sets + 1} of ${p.sets}`
    : t.phase === 'ready'
      ? 'Get into position'
      : t.phase === 'switch'
        ? 'Switch sides'
        : sideName
  return (
    <div className="hold" data-phase={t?.phase}>
      <p className="hold-title" aria-live="assertive">
        {heading}
      </p>
      {!complete && (
        <p className="hold-time" role="timer">
          {seconds}
        </p>
      )}
      <Dots sets={p.sets} done={state.sets} />
      <div className="hold-buttons">
        {!t && !complete && (
          <button type="button" className="button" onClick={() => onChange(startHold(state, Date.now()))}>
            {state.sets === 0 ? 'Start timer' : `Start set ${state.sets + 1}`}
          </button>
        )}
        {!t && complete && (
          <button type="button" className="text-button" onClick={() => onChange({ ...state, sets: p.sets - 1 })}>
            Repeat last set
          </button>
        )}
        {t && (
          <>
            <button type="button" className="button quiet" onClick={() => onChange(pause(state, Date.now()))}>
              {t.paused === undefined ? 'Pause' : 'Continue'}
            </button>
            {t.phase !== 'work' ? (
              <button type="button" className="button" onClick={() => onChange(advance(state, item, Date.now(), true))}>
                Start now
              </button>
            ) : (
              <button type="button" className="button quiet" onClick={() => onChange({ ...state, side: 0, timer: null })}>
                Restart set
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function SessionTimer({ state, now, onChange }: Omit<HoldProps, 'item'>) {
  if (state.sessionEndsAt === null) {
    return (
      <div className="session-timer">
        <button
          type="button"
          className="text-button"
          onClick={() =>
            onChange({ ...state, sessionEndsAt: Date.now() + MOBILITY_MINUTES * 60_000, sessionRang: false })
          }
        >
          Start a {MOBILITY_MINUTES}-minute timer
        </button>
      </div>
    )
  }
  const left = state.sessionEndsAt - now
  return (
    <div className="session-timer">
      <p>
        {left > 0 ? (
          <>
            <strong>{clock(Math.ceil(left / 1000))}</strong> left
          </>
        ) : (
          `${MOBILITY_MINUTES} minutes reached. Finish at your own pace.`
        )}
      </p>
      <button type="button" className="text-button" onClick={() => onChange({ ...state, sessionEndsAt: null })}>
        {left > 0 ? 'Stop timer' : 'Hide'}
      </button>
    </div>
  )
}
